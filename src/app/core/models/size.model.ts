export type SizeType = 'NUMERICA' | 'ALFABETICA';

export interface SizePayload{
    name: string;
    type: SizeType;
}

export interface Size{
    id: number;
    name: string;
    type: SizeType;
}