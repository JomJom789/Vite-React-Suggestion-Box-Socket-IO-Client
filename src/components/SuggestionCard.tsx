
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Suggestion } from "@/types/suggestion";
import { formatDistanceToNow } from "date-fns";
import { Heart, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

interface SuggestionCardProps {
  suggestion: Suggestion;
  onLike: (id: string) => void;
  onEdit: (suggestion: Suggestion) => void;
  onDelete: (id: string) => void;
}

const SuggestionCard = ({ suggestion, onLike, onEdit, onDelete }: SuggestionCardProps) => {
  const [isLiking, setIsLiking] = useState(false);
  
  const handleLike = async () => {
    setIsLiking(true);
    try {
      await onLike(suggestion._id);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <Card className="w-full transition-all hover:shadow-md">
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start">
          <p className="text-sm text-muted-foreground">
            {formatDistanceToNow(new Date(suggestion.createdAt), { addSuffix: true })}
          </p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(suggestion)}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(suggestion._id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <p className="text-base">{suggestion.text}</p>
        {suggestion.imageUrl && (
          <div className="mt-3 rounded-md overflow-hidden">
            <img 
              src={suggestion.imageUrl} 
              alt="Suggestion attachment" 
              className="w-full h-auto object-cover"
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-2 flex justify-between">
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 ${isLiking ? 'animate-heart-beat' : ''}`}
          disabled={isLiking}
          onClick={handleLike}
        >
          <Heart 
            className={`h-5 w-5 ${suggestion.likes > 0 ? 'fill-heart text-heart' : ''}`} 
          />
          <span>{suggestion.likes}</span>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default SuggestionCard;
