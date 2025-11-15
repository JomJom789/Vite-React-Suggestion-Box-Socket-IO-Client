
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CreateSuggestionDto, Suggestion } from "@/types/suggestion";
import { Image, Loader2, XCircle } from "lucide-react";
import { useRef, useState } from "react";

interface SuggestionFormProps {
  onSubmit: (data: CreateSuggestionDto) => Promise<void>;
  initialData?: Suggestion;
  isEditing?: boolean;
  onCancel?: () => void;
}

const SuggestionForm = ({ 
  onSubmit, 
  initialData, 
  isEditing = false, 
  onCancel 
}: SuggestionFormProps) => {
  const [text, setText] = useState(initialData?.text || "");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialData?.imageUrl || null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    try {
      await onSubmit({
        text: text.trim(),
        image: selectedImage || undefined
      });
      if (!isEditing) {
        setText("");
        setSelectedImage(null);
        setPreviewUrl(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className="w-full">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Suggestion" : "Add a Suggestion"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="suggestion-text">Your suggestion</Label>
            <Textarea
              id="suggestion-text"
              placeholder="Share your ideas here..."
              className="resize-none"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image" className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              <span>Add an image (optional)</span>
            </Label>
            <Input
              ref={fileInputRef}
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="cursor-pointer"
            />
          </div>

          {previewUrl && (
            <div className="relative w-full max-w-xs">
              <img 
                src={previewUrl} 
                alt="Preview" 
                className="w-full h-auto rounded-md"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-7 w-7 rounded-full"
                onClick={removeImage}
              >
                <XCircle className="h-5 w-5" />
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          {isEditing && onCancel && (
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button 
            type="submit"
            className={`${isEditing ? "" : "w-full"} bg-suggestion hover:bg-suggestion-dark`}
            disabled={isLoading || !text.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Saving..." : "Submitting..."}
              </>
            ) : (
              isEditing ? "Save Changes" : "Submit Suggestion"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default SuggestionForm;
