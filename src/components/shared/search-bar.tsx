"use client";

import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { useRef } from "react";

interface Props {
  placeholder?: string;
  className?: string;
}

export function SearchBar({ placeholder = "Search...", className }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  
  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    params.set("page", "1");
    replace(`${pathname}?${params.toString()}`);
  }, 500);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleSearch(e.target.value);
  };

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    handleSearch("");
  };

  const hasValue = inputRef.current?.value || searchParams.get("q");

  return (
    <div className={`relative flex-1 max-w-sm ${className}`}>
      <div className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground">
        <Search className="h-4 w-4" />
      </div>

      <Input
        ref={inputRef}
        type="search"
        placeholder={placeholder}
        className="pl-9 pr-8 bg-white transition-all focus:ring-2 focus:ring-amber-500/20"
        onChange={onChange}
        defaultValue={searchParams.get("q")?.toString()}
      />

      {hasValue && (
        <button
          onClick={handleClear}
          className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
