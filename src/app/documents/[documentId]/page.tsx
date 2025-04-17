import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "@/app/documents/[documentId]/document";
import { preloadQuery } from "convex/nextjs";
import { auth } from "@clerk/nextjs/server";
import { api } from "../../../../convex/_generated/api";
import type { Metadata } from 'next';

// Correct type only for the page component
interface DocumentIdPageProps {
  params: { documentId: Id<"documents"> };
}

// Fix for generateMetadata: use lighter params typing
export async function generateMetadata(
  { params }: { params: { documentId: string } }
): Promise<Metadata> {
  return {
    title: `Document ${params.documentId}`,
  };
}

const DocumentIdPage = async ({ params }: DocumentIdPageProps) => {
  const { documentId } = params;

  if (!documentId) {
    throw new Error("Missing documentId parameter");
  }

  const { getToken } = await auth();
  const token = (await getToken({ template: "convex" })) ?? undefined;

  if (!token) {
    throw new Error("Unauthorized");
  }

  const preloadedDocument = await preloadQuery(
    api.documents.getById,
    { id: documentId },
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

  return <Document preloadedDocument={preloadedDocument} />;
};

export default DocumentIdPage;
