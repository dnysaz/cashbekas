<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ListingModerationService
{
    private string $apiKey;
    private string $apiUrl = 'https://api.deepseek.com/v1/chat/completions';

    private string $rulesPath;
    private ?array $rulesCache = null;
    private string $systemPrompt;

    public function __construct()
    {
        $this->apiKey = config('admin.deepseek_api_key');
        $this->rulesPath = storage_path('app/moderation_rules.json');
        $this->systemPrompt = $this->buildSystemPrompt();
    }

    /**
     * Load rules from JSON file.
     *
     * @return array{forbidden: array<string, string[]>, names: array<string, string>, reasons: array<string, string>}
     */
    private function loadRules(): array
    {
        if ($this->rulesCache !== null) {
            return $this->rulesCache;
        }

        $forbidden = [];
        $names = [];
        $reasons = [];

        if (!file_exists($this->rulesPath)) {
            Log::warning('Moderation rules file not found', ['path' => $this->rulesPath]);
            $this->rulesCache = ['forbidden' => $forbidden, 'names' => $names, 'reasons' => $reasons];
            return $this->rulesCache;
        }

        $json = file_get_contents($this->rulesPath);
        $data = json_decode($json, true);

        if (!$data || !isset($data['rules']) || !is_array($data['rules'])) {
            Log::warning('Invalid moderation rules file');
            $this->rulesCache = ['forbidden' => $forbidden, 'names' => $names, 'reasons' => $reasons];
            return $this->rulesCache;
        }

        foreach ($data['rules'] as $rule) {
            $id = $rule['id'] ?? null;
            $isEnabled = $rule['enabled'] ?? true;
            $keywords = $rule['keywords'] ?? [];
            $reasonTemplate = $rule['reason'] ?? null;
            $name = $rule['name'] ?? strtoupper(str_replace('_', ' ', $id ?? ''));

            if (!$id || !$isEnabled || empty($keywords)) {
                continue;
            }

            $forbidden[$id] = $keywords;
            $names[$id] = $name;
            if ($reasonTemplate) {
                $reasons[$id] = $reasonTemplate;
            }
        }

        $this->rulesCache = ['forbidden' => $forbidden, 'names' => $names, 'reasons' => $reasons];
        return $this->rulesCache;
    }

    /**
     * Moderate a listing's title and description.
     *
     * @return array{approved: bool, reason: string|null}
     */
    public function moderate(string $title, string $description, ?int $price = null): array
    {
        // 1. Local keywords first — konten ilegal dapat alasan spesifik per kategori
        $localCheck = $this->checkLocalRules($title, $description);
        if ($localCheck !== null) {
            return $localCheck;
        }

        // 2. Price validation — harga palsu / tidak masuk akal
        if ($price !== null && $price < 1000) {
            return [
                'approved' => false,
                'reason' => 'Harga iklan tidak masuk akal. Harga minimal adalah Rp 1.000. Silakan masukkan harga yang sesuai dengan barang yang dijual.',
            ];
        }

        // 3. Check if AI moderation is enabled
        $aiEnabled = config('admin.ai_moderation_enabled', true);
        if (!$aiEnabled) {
            // AI disabled — approve based on local rules only
            return ['approved' => true, 'reason' => null];
        }

        // 4. DeepSeek AI — analisis lebih dalam (konten tersamar, leetspeak, harga tidak cocok barang)
        return $this->callDeepSeek($title, $description, $price);
    }

    /**
     * Transliterate leetspeak characters to normal letters.
     * Example: "g4nj4" → "ganja", "b4y1" → "bayi", "n4rk0b4" → "narkoba"
     */
    private function transliterateLeet(string $text): string
    {
        $leetMap = [
            '4' => 'a', '@' => 'a',
            '8' => 'b',
            '3' => 'e', '€' => 'e',
            '9' => 'g',
            '1' => 'i', '!' => 'i',
            '0' => 'o',
            '5' => 's', '$' => 's',
            '7' => 't',
            '2' => 'z',
        ];

        return strtr($text, $leetMap);
    }

    /**
     * Quick local check against known forbidden keywords.
     * Checks BOTH original text and leetspeak-transliterated text.
     * Returns null if no match found (proceed to AI), or moderation result if match.
     */
    private function checkLocalRules(string $title, string $description): ?array
    {
        $rawText = strtolower($title . ' ' . $description);
        // Also check leetspeak-transliterated version for offline protection
        $leetText = $this->transliterateLeet($rawText);

        $rules = $this->loadRules();

        foreach ($rules['forbidden'] as $category => $keywords) {
            foreach ($keywords as $keyword) {
                $lowerKeyword = strtolower($keyword);

                // Check original text
                if (str_contains($rawText, $lowerKeyword)) {
                    return [
                        'approved' => false,
                        'reason' => $this->getReasonForCategory($category, $keyword, $rules['reasons']),
                    ];
                }

                // Check leetspeak-transliterated text (catches "g4nj4", "b4y1", etc.)
                if (str_contains($leetText, $lowerKeyword)) {
                    return [
                        'approved' => false,
                        'reason' => $this->getReasonForCategory($category, $keyword, $rules['reasons']),
                    ];
                }
            }
        }

        return null;
    }

    /**
     * Get the reason string for a category, replacing {keyword} placeholder.
     */
    private function getReasonForCategory(string $category, string $keyword, array $reasons): string
    {
        $template = $reasons[$category] ?? "Iklan melanggar aturan Cashbekas. Terdeteksi kata kunci: \"{keyword}\".";
        return str_replace('{keyword}', $keyword, $template);
    }

    /**
     * Call DeepSeek API for AI-powered moderation.
     */
    private function callDeepSeek(string $title, string $description, ?int $price = null): array
    {
        if (empty($this->apiKey)) {
            // No API key configured — pass through (moderasi manual oleh admin)
            Log::warning('DeepSeek API key not configured. Skipping AI moderation.');
            return ['approved' => true, 'reason' => null];
        }

        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'Authorization' => "Bearer {$this->apiKey}",
                    'Content-Type' => 'application/json',
                ])
                ->post($this->apiUrl, [
                    'model' => 'deepseek-chat',
                    'response_format' => [
                        'type' => 'json_object',
                    ],
                    'messages' => [
                        ['role' => 'system', 'content' => $this->systemPrompt],
                        ['role' => 'user', 'content' => $this->buildUserPrompt($title, $description, $price)],
                    ],
                    'max_tokens' => 512,
                    'temperature' => 0.1,
                ]);

            if (!$response->successful()) {
                Log::error('DeepSeek API error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                // On API error, reject for safety
                return ['approved' => false, 'reason' => 'Sistem moderasi mengalami gangguan. Silakan coba publikasikan ulang nanti.'];
            }

            $data = $response->json();
            $content = $data['choices'][0]['message']['content'] ?? '';

            return $this->parseModerationResult($content);
        } catch (\Exception $e) {
            Log::error('DeepSeek API exception', ['error' => $e->getMessage()]);
            // On exception, reject for safety
            return ['approved' => false, 'reason' => 'Sistem moderasi mengalami gangguan. Silakan coba publikasikan ulang nanti.'];
        }
    }

    /**
     * Build the system prompt with moderation rules.
     * Reads names directly from the JSON file — no hardcoded mappings.
     */
    private function buildSystemPrompt(): string
    {
        $rules = $this->loadRules();
        $ruleList = [];
        $index = 1;

        foreach ($rules['forbidden'] as $id => $keywords) {
            $name = $rules['names'][$id] ?? strtoupper(str_replace('_', ' ', $id));
            $example = !empty($keywords) ? ' (' . implode(', ', array_slice($keywords, 0, 3)) . ', dll)' : '';
            $ruleList[] = "{$index}. {$name}: Dilarang{$example}";
            $index++;
        }

        $ruleText = implode("\n", $ruleList);

        $prompt = implode("\n", [
            'Kamu adalah moderator konten untuk marketplace Cashbekas.',
            'Tugasmu adalah memeriksa apakah judul dan deskripsi iklan melanggar aturan.',
            '',
            'Berikut adalah hal-hal yang DILARANG di Cashbekas:',
            '',
            $ruleText,
            '',
            'PETUNJUK:',
            '- Balas dengan JSON: {"approved": boolean, "reason": string|null}',
            '- approved = true jika iklan TIDAK melanggar aturan',
            '- approved = false jika iklan MELANGGAR aturan, sertakan alasan dalam bahasa Indonesia di field "reason"',
            '- Jelaskan secara spesifik aturan mana yang dilanggar dan kata/konteks apa yang mencurigakan',
            '- PERIKSA JUGA HARGA: Jika harga terlalu rendah atau tidak masuk akal untuk barang yang dijual (misal iPhone 15 seharga Rp 5.000, motor seharga Rp 10.000), tolak iklan tersebut karena indikasi penipuan.',
            '- Jika ragu, anggap iklan AMAN (approved: true)',
            '- Perhatikan variasi ejaan termasuk leetspeak (angka menggantikan huruf, misal "g4nj4" = ganja, "b4y1" = bayi)',
            '- Jangan menolak iklan hanya karena typo atau bahasa yang tidak baku selama tidak mencurigakan',
        ]);

        return $prompt;
    }

    /**
     * Build the user prompt with listing details for the AI.
     */
    private function buildUserPrompt(string $title, string $description, ?int $price = null): string
    {
        $prompt = "Judul: {$title}\n\nDeskripsi: {$description}";

        if ($price !== null) {
            $formattedPrice = number_format($price, 0, ',', '.');
            $prompt .= "\n\nHarga: Rp {$formattedPrice}";
        }

        return $prompt;
    }

    /**
     * Parse the JSON response from DeepSeek.
     */
    private function parseModerationResult(string $content): array
    {
        // Try to find JSON in the response
        $jsonPattern = '/\{[^}]*"approved"[^}]*\}/i';
        if (preg_match($jsonPattern, $content, $matches)) {
            $result = json_decode($matches[0], true);
            if ($result && isset($result['approved'])) {
                return [
                    'approved' => (bool) $result['approved'],
                    'reason' => $result['reason'] ?? null,
                ];
            }
        }

        // Fallback: check for boolean keywords
        if (stripos($content, '"approved": true') !== false) {
            return ['approved' => true, 'reason' => null];
        }
        if (stripos($content, '"approved": false') !== false) {
            return ['approved' => false, 'reason' => 'Iklan melanggar aturan Cashbekas.'];
        }

        // Fallback: approve
        return ['approved' => true, 'reason' => null];
    }
}
