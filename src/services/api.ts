
import { CreateSuggestionDto, Suggestion, UpdateSuggestionDto } from "@/types/suggestion";
import { io, Socket } from "socket.io-client";

const API_URL = "http://localhost:5000/api";
let socket: Socket | null = null;

// Create Socket.IO connection
export const connectSocket = () => {
  if (!socket) {
    socket = io("http://localhost:5000");
  }
  return socket;
};

// Disconnect Socket.IO
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Fetch all suggestions
export const fetchSuggestions = async (): Promise<Suggestion[]> => {
  try {
    const response = await fetch(`${API_URL}/suggestions`);
    if (!response.ok) {
      throw new Error("Failed to fetch suggestions");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    throw error;
  }
};

// Create a new suggestion
export const createSuggestion = async (data: CreateSuggestionDto): Promise<Suggestion> => {
  try {
    const formData = new FormData();
    formData.append("text", data.text);
    if (data.image) {
      formData.append("image", data.image);
    }

    const response = await fetch(`${API_URL}/suggestions`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to create suggestion");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating suggestion:", error);
    throw error;
  }
};

// Update a suggestion
export const updateSuggestion = async (id: string, data: UpdateSuggestionDto): Promise<Suggestion> => {
  try {
    const formData = new FormData();
    if (data.text) {
      formData.append("text", data.text);
    }
    if (data.image) {
      formData.append("image", data.image);
    }

    const response = await fetch(`${API_URL}/suggestions/${id}`, {
      method: "PUT",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to update suggestion");
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating suggestion:", error);
    throw error;
  }
};

// Delete a suggestion
export const deleteSuggestion = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/suggestions/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete suggestion");
    }
  } catch (error) {
    console.error("Error deleting suggestion:", error);
    throw error;
  }
};

// Like a suggestion
export const likeSuggestion = async (id: string): Promise<Suggestion> => {
  try {
    const response = await fetch(`${API_URL}/suggestions/${id}/like`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Failed to like suggestion");
    }

    return await response.json();
  } catch (error) {
    console.error("Error liking suggestion:", error);
    throw error;
  }
};
