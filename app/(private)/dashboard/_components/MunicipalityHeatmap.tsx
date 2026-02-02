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

interface MunicipalityHeatmapProps {
    period: "day" | "week" | "month" | "year";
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

export function MunicipalityHeatmap({ period }: MunicipalityHeatmapProps) {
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
                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/municipality-stats?period=${period}`,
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
                    }).filter(item => item.total > 0);

                    setData(validData);
                }
            } catch (error) {
                console.error("Error fetching municipality stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [period]);

    const maxTotal = useMemo(() => {
        return data.length > 0 ? Math.max(...data.map(d => d.total)) : 0;
    }, [data]);

    // Tarlac province center coordinates
    const tarlacCenter: [number, number] = [15.48, 120.59];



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
                <div className="h-[400px] flex items-center justify-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                        <span>Loading map...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                        Municipality Heatmap
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Geographic distribution of requests across Tarlac
                    </p>
                </div>
                {data.length > 0 && (
                    <div className="text-xs font-medium px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
                        {data.length} Active Areas
                    </div>
                )}
            </div>

            {loading ? (
                <div className="h-[400px] flex items-center justify-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                        <span>Loading map data...</span>
                    </div>
                </div>
            ) : (
                <div className="relative group">
                    <div className="h-[400px] rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-inner">
                        <MapContainer
                            center={tarlacCenter}
                            zoom={10}
                            style={{ height: "100%", width: "100%", zIndex: 0 }}
                            scrollWheelZoom={true}
                            zoomControl={false}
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
                                        color: '#ffffff',
                                        weight: 1,
                                        opacity: 0.9,
                                        fillOpacity: 0.7,
                                    }}
                                >
                                    <Tooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                                        <div className="text-xs font-semibold px-1">
                                            {item.municipality} ({item.total})
                                        </div>
                                    </Tooltip>
                                    <Popup className="custom-popup">
                                        <div className="p-2 min-w-[150px]">
                                            <h3 className="font-bold text-lg mb-3 border-b pb-2 border-zinc-100 dark:border-zinc-700 text-zinc-900">{item.municipality}</h3>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-zinc-500">Total Requests</span>
                                                    <span className="font-bold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md">{item.total}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-zinc-500">Pending</span>
                                                    <span className="font-medium text-orange-600">{item.pending}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-zinc-500">Approved</span>
                                                    <span className="font-medium text-emerald-600">{item.approved}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-zinc-500">Rejected</span>
                                                    <span className="font-medium text-red-600">{item.rejected}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Popup>
                                </CircleMarker>
                            ))}
                        </MapContainer>
                    </div>

                    {/* Overlay Legend */}
                    <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 shadow-lg text-xs z-[400]">
                        <div className="font-semibold text-zinc-800 dark:text-zinc-200 mb-2">Request Volume</div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-zinc-500">Low</span>
                            <div className="flex h-3 w-24">
                                <div className="flex-1 bg-emerald-100"></div>
                                <div className="flex-1 bg-emerald-300"></div>
                                <div className="flex-1 bg-emerald-400"></div>
                                <div className="flex-1 bg-emerald-500"></div>
                                <div className="flex-1 bg-emerald-600"></div>
                                <div className="flex-1 bg-emerald-700"></div>
                            </div>
                            <span className="text-zinc-500">High</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

