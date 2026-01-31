"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
    () => import("react-leaflet").then((mod) => mod.MapContainer),
    { ssr: false }
);
const TileLayer = dynamic(
    () => import("react-leaflet").then((mod) => mod.TileLayer),
    { ssr: false }
);
const CircleMarker = dynamic(
    () => import("react-leaflet").then((mod) => mod.CircleMarker),
    { ssr: false }
);
const Popup = dynamic(
    () => import("react-leaflet").then((mod) => mod.Popup),
    { ssr: false }
);
const Tooltip = dynamic(
    () => import("react-leaflet").then((mod) => mod.Tooltip),
    { ssr: false }
);

// Accurate coordinates for Tarlac municipalities
const MUNICIPALITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
    "Anao": { lat: 15.7293, lng: 120.6281 },
    "Bamban": { lat: 15.2732, lng: 120.5668 },
    "Camiling": { lat: 15.6866, lng: 120.4128 },
    "Capas": { lat: 15.3361, lng: 120.5899 },
    "Concepcion": { lat: 15.3401, lng: 120.6890 },
    "Gerona": { lat: 15.6069, lng: 120.5985 },
    "La Paz": { lat: 15.4411, lng: 120.7288 },
    "Mayantoc": { lat: 15.6193, lng: 120.3798 },
    "Moncada": { lat: 15.7336, lng: 120.5726 },
    "Paniqui": { lat: 15.6686, lng: 120.5858 },
    "Pura": { lat: 15.6236, lng: 120.6469 },
    "Ramos": { lat: 15.6658, lng: 120.6397 },
    "San Clemente": { lat: 15.7114, lng: 120.3608 },
    "San Jose": { lat: 15.4200, lng: 120.2974 },
    "San Manuel": { lat: 15.7989, lng: 120.6068 },
    "Santa Ignacia": { lat: 15.6149, lng: 120.4364 },
    "Tarlac City": { lat: 15.4802, lng: 120.5979 },
    "Victoria": { lat: 15.5770, lng: 120.6812 },
};

interface MunicipalityData {
    municipality: string;
    lat: number;
    lng: number;
    total: number;
    pending: number;
    approved: number;
    rejected: number;
}

// Color scale from light to dark based on intensity
function getColor(value: number, maxValue: number): string {
    if (maxValue === 0) return '#10b981';
    const intensity = value / maxValue;

    if (intensity === 0) return '#d1fae5'; // emerald-100
    if (intensity <= 0.2) return '#6ee7b7'; // emerald-300
    if (intensity <= 0.4) return '#34d399'; // emerald-400
    if (intensity <= 0.6) return '#10b981'; // emerald-500
    if (intensity <= 0.8) return '#059669'; // emerald-600
    return '#047857'; // emerald-700
}

function getRadius(value: number, maxValue: number): number {
    if (maxValue === 0) return 10;
    const minRadius = 8;
    const maxRadius = 25;
    return minRadius + (value / maxValue) * (maxRadius - minRadius);
}

export function MunicipalityHeatmap() {
    const [data, setData] = useState<MunicipalityData[]>([]);
    const [loading, setLoading] = useState(true);
    const [mapReady, setMapReady] = useState(false);

    useEffect(() => {
        // Import Leaflet CSS
        import("leaflet/dist/leaflet.css");
        setMapReady(true);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/municipality-stats`,
                    {
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );

                if (response.ok) {
                    const apiData: MunicipalityData[] = await response.json();

                    // Merge with accurate coordinates
                    const validData = apiData.map(item => {
                        // Try exact match or case-insensitive match
                        const municipalityName = Object.keys(MUNICIPALITY_COORDINATES).find(
                            key => key.toLowerCase() === item.municipality.toLowerCase()
                        );

                        if (municipalityName) {
                            const coords = MUNICIPALITY_COORDINATES[municipalityName];
                            return { ...item, lat: coords.lat, lng: coords.lng };
                        }
                        return item;
                    });

                    setData(validData);
                }
            } catch (error) {
                console.error("Error fetching municipality stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const maxTotal = useMemo(() => {
        return data.length > 0 ? Math.max(...data.map(d => d.total)) : 0;
    }, [data]);

    // Tarlac province center coordinates
    const tarlacCenter: [number, number] = [15.48, 120.52];

    if (!mapReady) {
        return (
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                <div className="mb-4">
                    <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                        Municipality Heatmap
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Geographic distribution of requests across Tarlac
                    </p>
                </div>
                <div className="h-[350px] flex items-center justify-center text-zinc-500">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-400"></div>
                        <span>Loading map...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    Municipality Heatmap
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Geographic distribution of requests across Tarlac
                </p>
            </div>

            {loading ? (
                <div className="h-[350px] flex items-center justify-center text-zinc-500">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-400"></div>
                        <span>Loading map data...</span>
                    </div>
                </div>
            ) : (
                <>
                    <div className="h-[350px] rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
                        <MapContainer
                            center={tarlacCenter}
                            zoom={10}
                            style={{ height: "100%", width: "100%" }}
                            scrollWheelZoom={true}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {data.map((item) => (
                                <CircleMarker
                                    key={item.municipality}
                                    center={[item.lat, item.lng]}
                                    radius={getRadius(item.total, maxTotal)}
                                    pathOptions={{
                                        fillColor: getColor(item.total, maxTotal),
                                        color: '#047857',
                                        weight: 2,
                                        opacity: 0.8,
                                        fillOpacity: 0.6,
                                    }}
                                >
                                    <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
                                        <div className="text-sm">
                                            <strong>{item.municipality}</strong>
                                            <br />
                                            Total: {item.total}
                                        </div>
                                    </Tooltip>
                                    <Popup>
                                        <div className="p-1">
                                            <h3 className="font-bold text-base mb-2">{item.municipality}</h3>
                                            <div className="space-y-1 text-sm">
                                                <p>Total Requests: <strong>{item.total}</strong></p>
                                                <p className="text-orange-600">Pending: {item.pending}</p>
                                                <p className="text-green-600">Approved: {item.approved}</p>
                                                <p className="text-red-600">Rejected: {item.rejected}</p>
                                            </div>
                                        </div>
                                    </Popup>
                                </CircleMarker>
                            ))}
                        </MapContainer>
                    </div>

                    {/* Legend */}
                    <div className="mt-4 flex items-center justify-center gap-6 text-xs text-zinc-600 dark:text-zinc-400">
                        <div className="flex items-center gap-2">
                            <span>Low</span>
                            <div className="flex">
                                <div className="w-4 h-4 rounded-l" style={{ backgroundColor: '#d1fae5' }}></div>
                                <div className="w-4 h-4" style={{ backgroundColor: '#6ee7b7' }}></div>
                                <div className="w-4 h-4" style={{ backgroundColor: '#34d399' }}></div>
                                <div className="w-4 h-4" style={{ backgroundColor: '#10b981' }}></div>
                                <div className="w-4 h-4" style={{ backgroundColor: '#059669' }}></div>
                                <div className="w-4 h-4 rounded-r" style={{ backgroundColor: '#047857' }}></div>
                            </div>
                            <span>High</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Circle size = request volume</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
