
import { Button } from "@/components/ui/button";
import SortDropdown from "@/components/SortDropdown";
import SuggestionCard from "@/components/SuggestionCard";
import SuggestionForm from "@/components/SuggestionForm";
import { useToast } from "@/components/ui/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  createSuggestion, 
  deleteSuggestion, 
  fetchSuggestions, 
  likeSuggestion, 
  updateSuggestion,
  connectSocket,
  disconnectSocket
} from "@/services/api";
import { CreateSuggestionDto, SortOption, Suggestion, UpdateSuggestionDto } from "@/types/suggestion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusCircle, RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";

const Index = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSuggestion, setEditingSuggestion] = useState<Suggestion | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.LIKES_DESC);
  
  // Initialize Socket.IO connection
  useEffect(() => {
    const socket = connectSocket();
    
    socket.on("connect", () => {
      console.log("Socket.IO connection established");
    });
    
    socket.on("suggestion_updated", () => {
      console.log("Socket.IO: suggestion updated");
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    });
    
    socket.on("error", (error) => {
      console.error("Socket.IO error:", error);
    });
    
    return () => {
      socket.off("connect");
      socket.off("suggestion_updated");
      socket.off("error");
      disconnectSocket();
    };
  }, [queryClient]);

  // Fetch suggestions
  const { data: suggestions = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["suggestions"],
    queryFn: fetchSuggestions,
  });

  // Handle form submissions
  const handleCreateSuggestion = async (data: CreateSuggestionDto) => {
    try {
      await createSuggestion(data);
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
      toast({
        title: "Success",
        description: "Your suggestion has been submitted!",
      });
      setShowAddForm(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit your suggestion. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateSuggestion = async (data: UpdateSuggestionDto) => {
    if (!editingSuggestion) return;
    
    try {
      await updateSuggestion(editingSuggestion._id, data);
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
      toast({
        title: "Success",
        description: "Your suggestion has been updated!",
      });
      setEditingSuggestion(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update your suggestion. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLikeSuggestion = async (id: string) => {
    try {
      await likeSuggestion(id);
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to like this suggestion. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSuggestion = async (id: string) => {
    try {
      await deleteSuggestion(id);
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
      toast({
        title: "Success",
        description: "Suggestion deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete this suggestion. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Sort suggestions
  const sortedSuggestions = [...suggestions].sort((a, b) => {
    switch (sortOption) {
      case SortOption.LIKES_DESC:
        return b.likes - a.likes;
      case SortOption.LIKES_ASC:
        return a.likes - b.likes;
      case SortOption.DATE_DESC:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case SortOption.DATE_ASC:
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-suggestion-dark mb-2">Suggestion Box</h1>
          <p className="text-muted-foreground">Share your ideas and vote for your favorites!</p>
        </header>

        {/* Main Content */}
        <main className="space-y-8">
          {/* Action Bar */}
          <div className="flex flex-wrap gap-4 justify-between items-center">
            {isMobile ? (
              <Button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-suggestion hover:bg-suggestion-dark"
              >
                {showAddForm ? "Cancel" : "Add Suggestion"}
              </Button>
            ) : (
              <Button 
                onClick={() => setShowAddForm(!showAddForm)}
                variant="outline"
                className="gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{showAddForm ? "Cancel" : "Add Suggestion"}</span>
              </Button>
            )}
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => refetch()}
                disabled={isLoading}
              >
                <RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                <span className="sr-only">Refresh</span>
              </Button>
              <SortDropdown 
                currentSort={sortOption}
                onSortChange={setSortOption}
              />
            </div>
          </div>

          {/* Add/Edit Form */}
          {(showAddForm || editingSuggestion) && (
            <div className="mb-6">
              <SuggestionForm 
                onSubmit={editingSuggestion ? handleUpdateSuggestion : handleCreateSuggestion}
                initialData={editingSuggestion || undefined}
                isEditing={!!editingSuggestion}
                onCancel={() => {
                  setEditingSuggestion(null);
                  setShowAddForm(false);
                }}
              />
            </div>
          )}

          {/* Suggestions List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12">
                <RefreshCcw className="h-8 w-8 animate-spin mx-auto mb-4 text-suggestion" />
                <p className="text-muted-foreground">Loading suggestions...</p>
              </div>
            ) : isError ? (
              <div className="text-center py-12">
                <p className="text-destructive mb-4">Failed to load suggestions</p>
                <Button onClick={() => refetch()}>Try Again</Button>
              </div>
            ) : sortedSuggestions.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                <p className="text-muted-foreground mb-4">No suggestions yet. Be the first to add one!</p>
                <Button 
                  onClick={() => setShowAddForm(true)}
                  className="bg-suggestion hover:bg-suggestion-dark"
                >
                  Add Suggestion
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedSuggestions.map((suggestion) => (
                  <SuggestionCard
                    key={suggestion._id}
                    suggestion={suggestion}
                    onLike={handleLikeSuggestion}
                    onEdit={setEditingSuggestion}
                    onDelete={handleDeleteSuggestion}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
