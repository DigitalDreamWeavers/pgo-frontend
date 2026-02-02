export interface AssistiveDevice {
    id: string;
    month: string;
    date_requested: string;
    name: string;
    sitio_purok_house_no: string;
    barangay: string;
    municipality: string;
    district: string;
    contact_number: string;
    type_of_assistive_device: string;
    date_received: string;
    delivery: string;
    status: string;
    created_at?: string;
    updated_at?: string;
}

export interface HospitalBill {
    id: string;
    date: string;
    control_no: string;
    name_of_relative: string;
    street_blk_number: string;
    barangay: string;
    municipality: string;
    contact_number: string;
    date_contact: string;
    name_of_patient: string;
    diagnosis_purpose: string;
    type_of_assistance: string;
    cdr: string;
    remarks: string;
    status: string;
    created_at?: string;
    updated_at?: string;
}

export interface MedicineRequest {
    id: string;
    control_no: string;
    date_request_received: string;
    name: string;
    sitio_purok_no: string;
    barangay: string;
    municipality: string;
    district: string;
    contact_number: string;
    date_received: string;
    delivery: string;
    status: string;
    count: string;
    care_of: string;
    meds: string;
    created_at?: string;
    updated_at?: string;
}

export type SocialService = AssistiveDevice | HospitalBill | MedicineRequest;

export type ServiceType = 'assistive-devices' | 'hospital-bills' | 'medicine-requests';

export interface ServiceCategory {
    id: ServiceType;
    name: string;
    description: string;
    icon: string;
    columns: Array<{
        key: string;
        label: string;
        sortable?: boolean;
        width?: string;
    }>;
}
