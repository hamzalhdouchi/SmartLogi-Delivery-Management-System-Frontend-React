export interface ClientExpediteur {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    adresse: string;
    dateCreation?: string;
}

export interface ClientExpediteurUpdate {
    id: string;
    nom?: string;
    prenom?: string;
    email?: string;
    telephone?: string;
    adresse?: string;
}

export interface ClientExpediteurAdvanced extends ClientExpediteur {
    colis?: any[];
}
