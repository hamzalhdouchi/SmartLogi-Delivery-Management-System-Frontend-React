export interface Product {
    id: string;
    nom: string;
    categorie: string;
    poids: number;
    prix: number;
    dateCreation?: string;
}

export interface ProductCreate {
    nom: string;
    categorie: string;
    poids: number;
    prix: number;
}

export interface ProductUpdate {
    id: string;
    nom: string;
    categorie?: string;
    poids?: number;
    prix?: number;
}
