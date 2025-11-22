"use client";

import { Button } from "@/components/ui/button";
import { ProductCategory } from "@prisma/client";
import { useRouter, useSearchParams } from "next/navigation";

interface Props {
  categories: ProductCategory[];
}

export function CategoryFilter({ categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category") || "all";

  const handleFilter = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "all") {
      params.delete("category");
    } else {
      params.set("category", slug);
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
      <Button 
        variant={currentCategory === "all" ? "default" : "outline"}
        onClick={() => handleFilter("all")}
        className="rounded-full"
      >
        All Items
      </Button>
      {categories.map((c) => (
        <Button
          key={c.id}
          variant={currentCategory === c.slug ? "default" : "outline"}
          onClick={() => handleFilter(c.slug)}
          className="rounded-full whitespace-nowrap"
        >
          {c.icon} {c.name}
        </Button>
      ))}
    </div>
  );
}
