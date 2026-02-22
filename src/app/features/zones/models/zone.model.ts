export interface Zone {
    id: string;
    nom: string;
    codePostal: string;
    dateCreation?: string;
}

export interface ZoneCreate {
    nom: string;
    codePostal: string;
}

export interface ZoneUpdate {
    id?: string;
    nom?: string;
    codePostal?: string;
}

export interface ZoneDetailed extends Zone {
    nombreLivreurs: number;
    nombreColis: number;
    livreurs: any[];
    colis: any[];
}
