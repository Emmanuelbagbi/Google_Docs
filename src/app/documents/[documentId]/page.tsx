import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "@/app/documents/[documentId]/document";
import { preloadQuery } from "convex/nextjs";
import { auth } from "@clerk/nextjs/server";
import { api } from "../../../../convex/_generated/api";
import type { Metadata } from 'next';

// Explicitly type your route parameters
interface RouteParams {
  params: { 
    documentId: Id<"documents">;
  };
  searchParams?: Record<string, string | string[] | undefined>;
}

export async function generateMetadata({
  params
}: RouteParams): Promise<Metadata> {
  return {
    title: `Document ${params.documentId}`,
    description: `Editing document ${params.documentId}`,
  };
}

export default async function DocumentPage({ params }: RouteParams) {
  // Validate documentId immediately
  if (!params.documentId || typeof params.documentId !== 'string') {
    console.error('Invalid documentId:', params.documentId);
    return <div className="p-4 text-red-500">Invalid document ID</div>;
  }

  // Auth check with error boundary
  let token: string | undefined;
  try {
    const { getToken } = auth();
    token = (await getToken({ template: "convex" })) ?? undefined;
  } catch (authError) {
    console.error('Authentication error:', authError);
    return <div className="p-4 text-red-500">Authentication failed</div>;
  }

  if (!token) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg">Unauthorized access</p>
      </div>
    );
  }

  // Document loading with error handling
  let preloadedDocument;
  try {
    preloadedDocument = await preloadQuery(
      api.documents.getById,
      { id: params.documentId },
      { token }
    );
  } catch (queryError) {
    console.error('Document query failed:', queryError);
    return (
      <div className="p-4 bg-yellow-100 text-yellow-800">
        Error loading document
      </div>
    );
  }

  if (!preloadedDocument) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <h1 className="text-2xl font-bold">Document not found</h1>
        <p>ID: {params.documentId}</p>
      </div>
    );
  }

  return <Document preloadedDocument={preloadedDocument} />;
}