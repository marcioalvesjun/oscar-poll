export interface User {
  uid: string;
  username: string; // Extracted from username@oscarpoll.app
  createdAt: number;
}

export interface Category {
  id: string; 
  namePtBr: string;
  nameEn: string;
  order: number;
}

export interface Movie {
  id: string;
  namePtBr: string;
  nameEn: string;
  imageUrl?: string;
}

export interface Nominee {
  id: string; 
  categoryId: string;
  movieId: string;
  movieNamePtBr: string;
  movieNameEn: string;
  nomineeName: string; // e.g., "Christopher Nolan" or "Oppenheimer" if it's best picture
}

export interface Vote {
  id: string; 
  userId: string;
  categoryId: string;
  willWinNomineeId: string | null;
  wantToWinNomineeId: string | null;
}

export interface Winner {
  id: string; // Same as categoryId for uniqueness
  categoryId: string;
  nomineeId: string; // The ID of the winning nominee
}
