
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortOption } from "@/types/suggestion";
import { ArrowDownAZ, ArrowUpAZ, CalendarDays, Heart, SortDesc } from "lucide-react";

interface SortDropdownProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SortDropdown = ({ currentSort, onSortChange }: SortDropdownProps) => {
  const getSortLabel = (sort: SortOption): string => {
    switch (sort) {
      case SortOption.LIKES_DESC:
        return "Most Liked";
      case SortOption.LIKES_ASC:
        return "Least Liked";
      case SortOption.DATE_DESC:
        return "Newest First";
      case SortOption.DATE_ASC:
        return "Oldest First";
      default:
        return "Sort";
    }
  };

  const getSortIcon = (sort: SortOption) => {
    switch (sort) {
      case SortOption.LIKES_DESC:
      case SortOption.LIKES_ASC:
        return <Heart className="h-4 w-4" />;
      case SortOption.DATE_DESC:
      case SortOption.DATE_ASC:
        return <CalendarDays className="h-4 w-4" />;
      default:
        return <SortDesc className="h-4 w-4" />;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          {getSortIcon(currentSort)}
          <span>{getSortLabel(currentSort)}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px]">
        <DropdownMenuLabel>Sort Suggestions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="gap-2 cursor-pointer"
          onClick={() => onSortChange(SortOption.LIKES_DESC)}
        >
          <Heart className="h-4 w-4" />
          <span>Most Liked</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          className="gap-2 cursor-pointer"
          onClick={() => onSortChange(SortOption.LIKES_ASC)}
        >
          <Heart className="h-4 w-4" />
          <span>Least Liked</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="gap-2 cursor-pointer"
          onClick={() => onSortChange(SortOption.DATE_DESC)}
        >
          <ArrowDownAZ className="h-4 w-4" />
          <span>Newest First</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          className="gap-2 cursor-pointer"
          onClick={() => onSortChange(SortOption.DATE_ASC)}
        >
          <ArrowUpAZ className="h-4 w-4" />
          <span>Oldest First</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SortDropdown;
