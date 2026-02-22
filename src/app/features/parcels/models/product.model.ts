export interface Product {
    id: string;
    nom: string;
    description?: string;
    categorie: string;
    poids: number;
    prix: number;
    createdAt?: Date;
    updatedAt?: Date;
}
