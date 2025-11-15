
export interface Suggestion {
  _id: string;
  text: string;
  imageUrl?: string;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSuggestionDto {
  text: string;
  image?: File;
}

export interface UpdateSuggestionDto {
  text?: string;
  image?: File;
}

export enum SortOption {
  LIKES_DESC = "likes-desc",
  LIKES_ASC = "likes-asc",
  DATE_DESC = "date-desc",
  DATE_ASC = "date-asc"
}
