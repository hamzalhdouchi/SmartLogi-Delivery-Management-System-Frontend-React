export interface Livreur {
    id: string;
    nom: string;
    prenom: string;
    telephone: string;
    vehicule: string;
    dateCreation?: string;
    zoneId?: string;
    zoneNom?: string;
}

export interface LivreurDetailed extends Livreur {
    nombreColisAssignes: number;
    nombreColisLives: number;
    nombreColisEnCours: number;
    colisAssignes: ColisSimple[];
}

export interface ColisSimple {
    id: string;
    description: string;
    statut: string;
    priorite: string;
    poids: number;
    dateCreation: string;
}

export interface LivreurUpdate {
    id?: string;
    nom?: string;
    prenom?: string;
    telephone?: string;
    vehicule?: string;
    zoneId?: string;
}

export interface LivreurPage {
    content: Livreur[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}
