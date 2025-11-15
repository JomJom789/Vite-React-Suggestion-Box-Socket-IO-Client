
import { Suggestion } from "@/types/suggestion";

// Initial sample data
export const initialSuggestions: Suggestion[] = [
  {
    _id: "1",
    text: "Add dark mode support to improve user experience at night",
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop",
    likes: 15,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "2",
    text: "Implement user profiles with profile pictures and bios",
    likes: 8,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "3",
    text: "Create a mobile app version of this platform",
    imageUrl: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&h=500&fit=crop",
    likes: 20,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "4",
    text: "Add notification system for likes and comments",
    likes: 5,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Mock database
let suggestions = [...initialSuggestions];

// Generate a mock image URL (in a real app, this would be a file upload)
const generateMockImageUrl = (): string | undefined => {
  const imageUrls = [
    "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=800&h=500&fit=crop",
    "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&h=500&fit=crop",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=500&fit=crop",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=500&fit=crop"
  ];
  
  // 40% chance of having no image
  if (Math.random() > 0.6) {
    return undefined;
  }
  
  return imageUrls[Math.floor(Math.random() * imageUrls.length)];
};

// Mock APIs
export const getSuggestions = (): Suggestion[] => {
  return suggestions;
};

export const getSuggestionById = (id: string): Suggestion | undefined => {
  return suggestions.find(suggestion => suggestion._id === id);
};

export const createSuggestionMock = (text: string, imageFile?: File): Suggestion => {
  const newSuggestion: Suggestion = {
    _id: Date.now().toString(),
    text,
    imageUrl: imageFile ? generateMockImageUrl() : undefined,
    likes: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  suggestions = [newSuggestion, ...suggestions];
  return newSuggestion;
};

export const updateSuggestionMock = (id: string, text?: string, imageFile?: File): Suggestion | undefined => {
  const index = suggestions.findIndex(suggestion => suggestion._id === id);
  if (index === -1) return undefined;
  
  const updatedSuggestion = {
    ...suggestions[index],
    text: text || suggestions[index].text,
    imageUrl: imageFile ? generateMockImageUrl() : suggestions[index].imageUrl,
    updatedAt: new Date().toISOString()
  };
  
  suggestions[index] = updatedSuggestion;
  return updatedSuggestion;
};

export const deleteSuggestionMock = (id: string): boolean => {
  const initialLength = suggestions.length;
  suggestions = suggestions.filter(suggestion => suggestion._id !== id);
  return suggestions.length < initialLength;
};

export const likeSuggestionMock = (id: string): Suggestion | undefined => {
  const index = suggestions.findIndex(suggestion => suggestion._id === id);
  if (index === -1) return undefined;
  
  const updatedSuggestion = {
    ...suggestions[index],
    likes: suggestions[index].likes + 1,
    updatedAt: new Date().toISOString()
  };
  
  suggestions[index] = updatedSuggestion;
  return updatedSuggestion;
};

// Reset to initial state (for testing)
export const resetSuggestions = (): void => {
  suggestions = [...initialSuggestions];
};
