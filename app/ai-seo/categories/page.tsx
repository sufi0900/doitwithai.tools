import { client } from "@/sanity/lib/client";
// import Link from "next/link";

export const revalidate = 3600;

async function fetchSubcategories() {
  const query = `*[_type == "seoSubcategory"] {
    title,
    slug,
    description
  }`;
  return await client.fetch(query, {}, { next: { revalidate: 3600, tags: ["seoSubcategory"] } });
}

export default async function SubcategoriesPage() {
  const subcategories = await fetchSubcategories();

  return (
   <></>
  );
}
