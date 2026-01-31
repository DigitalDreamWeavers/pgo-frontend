"use client";

import { useEffect, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { locationService, Municipality, Barangay } from "@/lib/location-service";
import { SelectField } from "./SelectField";

export function LocationFields() {
    const { control, watch, setValue, getValues, formState: { errors } } = useFormContext();

    const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
    const [barangays, setBarangays] = useState<Barangay[]>([]);
    const [loadingMuni, setLoadingMuni] = useState(false);
    const [loadingBrgy, setLoadingBrgy] = useState(false);

    const watchedMunicipality = watch("municipality_address");

    useEffect(() => {
        const fetchMuni = async () => {
            setLoadingMuni(true);
            try {
                const data = await locationService.getTarlacMunicipalities();
                setMunicipalities(data);
            } catch (err) {
                console.error("Failed to load municipalities", err);
            } finally {
                setLoadingMuni(false);
            }
        };
        fetchMuni();
    }, []);

    useEffect(() => {
        const fetchBrgy = async () => {
            if (!watchedMunicipality || municipalities.length === 0) {
                setBarangays([]);
                return;
            }

            // Find official municipality from list to get code
            const matchedMuni = municipalities.find(m =>
                m.name.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                watchedMunicipality.toLowerCase().replace(/[^a-z0-9]/g, '')
            );

            if (matchedMuni) {
                setLoadingBrgy(true);
                try {
                    const data = await locationService.getBarangays(matchedMuni.code);
                    setBarangays(data);
                } catch (err) {
                    console.error("Failed to load barangays", err);
                } finally {
                    setLoadingBrgy(false);
                }
            }
        };
        fetchBrgy();
    }, [watchedMunicipality, municipalities]);

    return (
        <>
            <Controller
                name="municipality_address"
                control={control}
                render={({ field }) => (
                    <SelectField
                        label="Municipality"
                        required
                        disabled={loadingMuni}
                        options={municipalities.map(m => ({ label: m.name, value: m.name }))}
                        error={errors.municipality_address as any}
                        {...field}
                        onChange={(e) => {
                            field.onChange(e);
                            setValue("organization_barangay", "");
                        }}
                    />
                )}
            />

            <Controller
                name="organization_barangay"
                control={control}
                render={({ field }) => (
                    <SelectField
                        label="Barangay"
                        disabled={!watchedMunicipality || loadingBrgy}
                        options={barangays.map(b => ({ label: b.name, value: b.name }))}
                        error={errors.organization_barangay as any}
                        {...field}
                    />
                )}
            />
        </>
    );
}
