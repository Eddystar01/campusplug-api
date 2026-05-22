import { Request, Response } from "express";

import prisma from "../prisma/client.js";

interface AuthRequest extends Request {
  userId?: string;
}

export const createListing = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const {
      title,
      description,
      price,
      category,
      condition,
      images,
      school,
      location,
    } = req.body;

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price,
        category,
        condition,
        images,
        school,
        location,
        sellerId: req.userId!,
      },
    });

    return res.status(201).json({
      message: "Listing created successfully",
      listing,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getListings = async (
  req: Request,
  res: Response
) => {
  try {
    const listings = await prisma.listing.findMany({
      include: {
        seller: {
          select: {
            id: true,
            fullname: true,
            school: true,
            verified: true,
            trustScore: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      listings,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getSingleListing = async (
  req: Request,
  res: Response
) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: {
        id: req.params.id as string,
      },
      include: {
        seller: {
          select: {
            id: true,
            fullname: true,
            school: true,
            verified: true,
            trustScore: true,
          },
        },
      },
    });

    if (!listing) {
      return res.status(404).json({
        message: "Listing not found",
      });
    }

    return res.status(200).json({
      listing,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateListing = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: {
        id: req.params.id as string,
      },
    });

    if (!listing) {
      return res.status(404).json({
        message: "Listing not found",
      });
    }

    if (listing.sellerId !== req.userId) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    const updatedListing = await prisma.listing.update({
      where: {
        id: req.params.id as string,
      },
      data: req.body,
    });

    return res.status(200).json({
      message: "Listing updated successfully",
      listing: updatedListing,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteListing = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: {
        id: req.params.id as string,
      },
    });

    if (!listing) {
      return res.status(404).json({
        message: "Listing not found",
      });
    }

    if (listing.sellerId !== req.userId) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    await prisma.listing.delete({
      where: {
        id: req.params.id as string,
      },
    });

    return res.status(200).json({
      message: "Listing deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};