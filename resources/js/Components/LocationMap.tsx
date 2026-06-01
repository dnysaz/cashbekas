interface LocationMapProps {
    address: string;
}

export default function LocationMap({ address }: LocationMapProps) {
    const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

    return (
        <div className="w-full rounded-xl overflow-hidden border border-gray-200">
            <iframe
                src={mapUrl}
                width="100%"
                height="200"
                style={{ border: 0, display: 'block' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Peta lokasi ${address}`}
            />
        </div>
    );
}
