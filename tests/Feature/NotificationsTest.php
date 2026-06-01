<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\CreditPurchase;
use App\Models\Listing;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\CreditPurchased;
use App\Notifications\ListingApproved;
use App\Notifications\ListingDeleted;
use App\Notifications\ListingRejected;
use App\Notifications\ListingSubmitted;
use App\Notifications\WelcomeEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class NotificationsTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected User $admin;
    protected Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        Setting::create(['key' => 'default_credits', 'value' => '5', 'group' => 'general']);

        $this->user = User::factory()->create(['credit_balance' => 10]);
        $this->admin = User::factory()->create(['role' => 'admin']);

        $parent = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik', 'sort_order' => 0]);
        $this->category = Category::create([
            'name' => 'Handphone', 'slug' => 'handphone',
            'parent_id' => $parent->id, 'sort_order' => 0,
        ]);
    }

    public function test_welcome_email_content(): void
    {
        $notification = new WelcomeEmail($this->user);
        $mail = $notification->toMail($this->user);

        $this->assertStringContainsString('Selamat Datang di Cashbekas!', $mail->subject);
        $this->assertStringContainsString($this->user->name, $mail->render());
    }

    public function test_listing_approved_content(): void
    {
        $listing = Listing::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'title' => 'iPhone 12',
            'price' => 5000000,
            'slug' => 'iphone-12',
        ]);

        $notification = new ListingApproved($listing);
        $mail = $notification->toMail($this->user);

        $this->assertStringContainsString('Iklan Disetujui: iPhone 12', $mail->subject);
        $this->assertStringContainsString('telah disetujui', $mail->render());
    }

    public function test_listing_rejected_content(): void
    {
        $listing = Listing::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'title' => 'Barang Terlarang',
            'slug' => 'barang-terlarang',
        ]);

        $notification = new ListingRejected($listing, 'Iklan melanggar aturan');
        $mail = $notification->toMail($this->user);

        $this->assertStringContainsString('Iklan Ditolak: Barang Terlarang', $mail->subject);
        $this->assertStringContainsString('Iklan melanggar aturan', $mail->render());
    }

    public function test_listing_deleted_content(): void
    {
        $listing = Listing::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'title' => 'Barang Dihapus',
            'slug' => 'barang-dihapus',
        ]);

        $notification = new ListingDeleted($listing, 'dihapus');
        $mail = $notification->toMail($this->user);

        $this->assertStringContainsString('Iklan Dihapus: Barang Dihapus', $mail->subject);
        $this->assertStringContainsString('telah dihapus', $mail->render());
    }

    public function test_credit_purchased_content(): void
    {
        $purchase = CreditPurchase::create([
            'user_id' => $this->user->id,
            'credits' => 50,
            'amount' => 500000,
            'status' => 'success',
            'transaction_id' => 'TRX-001',
            'payment_details' => ['payment_type' => 'bank_transfer'],
            'paid_at' => now(),
        ]);

        $notification = new CreditPurchased($purchase, 55);
        $mail = $notification->toMail($this->user);

        $this->assertStringContainsString('Pembelian Kredit Berhasil', $mail->subject);
        $this->assertStringContainsString('50 kredit', $mail->render());
        $this->assertStringContainsString('55 kredit', $mail->render());
        $this->assertStringContainsString('TRX-001', $mail->render());
    }

    public function test_listing_submitted_content(): void
    {
        $listing = Listing::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'title' => 'Barang Baru',
            'slug' => 'barang-baru',
        ]);

        $notification = new ListingSubmitted($listing, $this->user);
        $mail = $notification->toMail($this->admin);

        $this->assertStringContainsString('Iklan Baru: Barang Baru', $mail->subject);
        $this->assertStringContainsString($this->user->email, $mail->render());
    }

    public function test_welcome_email_sent_on_registration(): void
    {
        Notification::fake();

        $response = $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class)->post('/register', [
            'name' => 'New User',
            'email' => 'newuser@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertStatus(302);

        $user = User::where('email', 'newuser@example.com')->first();
        $this->assertNotNull($user);

        Notification::assertSentTo($user, WelcomeEmail::class);
    }

    public function test_listing_submitted_sent_to_admins(): void
    {
        Notification::fake();

        $this->user->update(['credit_balance' => 10]);

        $this->actingAs($this->user);

        $response = $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class)->post('/listings', [
            'category_id' => $this->category->id,
            'title' => 'Test Listing',
            'description' => 'Description test',
            'price' => 500000,
            'condition' => 'good',
            'is_negotiable' => true,
            'status' => 'active',
            'location' => 'Jakarta',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertStatus(302);

        Notification::assertSentTo($this->admin, ListingSubmitted::class);
    }

    public function test_listing_deleted_sent_on_delete(): void
    {
        Notification::fake();

        $listing = Listing::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'title' => 'To Delete',
            'slug' => 'to-delete',
        ]);

        $this->actingAs($this->user);
        $response = $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class)->delete('/listings/' . $listing->id);

        $response->assertStatus(302);

        Notification::assertSentTo($this->user, ListingDeleted::class);
    }
}
