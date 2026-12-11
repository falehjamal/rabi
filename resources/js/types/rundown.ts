export interface RundownPage {
    id: number;
    names: string;
    date_label: string;
    akad_place: string;
    resepsi_place: string;
    credit_label: string;
    credit_name: string;
}

export interface RundownItem {
    id: number;
    time_label: string;
    title: string;
    position: number;
}
