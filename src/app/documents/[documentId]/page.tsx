import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "@/app/documents/[documentId]/document";
import { preloadQuery } from "convex/nextjs";
import { auth } from "@clerk/nextjs/server";
import { api } from "../../../../convex/_generated/api";
import type { Metadata } from "next";

// Metadata generation
export async function generateMetadata(
  { params }: { params: { documentId: string } }
): Promise<Metadata> {
  return {
    title: `Document ${params.documentId}`,
  };
}

// Page component
export default async function DocumentIdPage(
  { params }: { params: { documentId: string } }
) {
  const { documentId } = params;

  if (!documentId) {
    throw new Error("Missing documentId parameter");
  }

  // Authenticate and fetch token
  const { getToken } = await auth();
  const token = (await getToken({ template: "convex" })) ?? undefined;

  if (!token) {
    throw new Error("Unauthorized");
  }

  // Fetch document data
  const preloadedDocument = await preloadQuery(
    api.documents.getById,
    { id: documentId as Id<"documents"> },
    { token }
  ).catch((error) => {
    console.error("Query failed:", error);
    return null;
  });

  if (!preloadedDocument) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Document not found</p>
      </div>
    );
  }

  // Render Document component with the preloaded data
  return <Document preloadedDocument={preloadedDocument} />;
}


