// src/app/documents/[documentId]/page.tsx

import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "@/app/documents/[documentId]/document";

import { preloadQuery } from "convex/nextjs";
import { auth } from "@clerk/nextjs/server";
import { api } from "../../../../convex/_generated/api";

interface DocumentIdPageProps {
  params: {
    documentId: Id<"documents">; // Change this to use Id type directly
  };
}

const DocumentIdPage = async ({ params }: DocumentIdPageProps) => {
  // Remove the type assertion here since we're now properly typing the params
  const documentId = params.documentId;

  const { getToken } = await auth();
  const token = (await getToken({ template: "convex" })) ?? undefined;

  if (!token) {
    console.error("Unauthorized access attempt");
    throw new Error("Unauthorized");
  }

  console.log("Loading Document ... ");
  console.log("Document ID:", documentId);
  console.log("Token:", token);

  // Preload the document from Convex backend
  const preloadedDocument = await preloadQuery(
    api.documents.getById,
    { id: documentId },
    { token }
  );

  // Handle case where document is not found
  if (!preloadedDocument) {
    console.error("Document not found:", documentId);
    return <div>Document not found</div>;
  }

  return <Document preloadedDocument={preloadedDocument} />;
};

export default DocumentIdPage;
