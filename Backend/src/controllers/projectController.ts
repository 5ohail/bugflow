import { Request, Response } from 'express';
import prisma from '../config/db';

// Helper to map Prisma Project schema to Mongo-like shape expected by frontend
const mapProject = (project: any) => {
  if (!project) return null;
  return {
    ...project,
    _id: project.id,
  };
};

// @desc    Create new project
// @route   POST /api/projects
export const createProject = async (req: Request, res: Response) => {
  try {
    const { name, description, lead, status, team } = req.body;

    // --- ALGORITHM: Auto-generate Project Code ---
    const generatedCode = name
      .replace(/\s/g, '')
      .substring(0, 4)
      .toUpperCase();

    const project = await prisma.project.create({
      data: {
        name,
        description,
        lead,
        status: status || 'Active',
        projectCode: generatedCode,
        team: team || [],
      },
    });

    res.status(201).json(mapProject(project));
  } catch (err: any) {
    // Unique constraint violation in Prisma is code P2002
    if (err.code === 'P2002') {
      return res.status(400).json({
        message: 'Project name or generated code already exists.',
      });
    }

    res.status(400).json({
      message: err.message || 'Server Error',
    });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(projects.map(mapProject));
  } catch (err: any) {
    res.status(500).json({ message: 'Error fetching projects' });
  }
};

// @desc    Update project
// @route   POST /api/projects/:id
export const updateProjects = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, lead, status, team } = req.body;

    const updated = await prisma.project.update({
      where: { id },
      data: {
        name,
        description,
        lead,
        status,
        team,
      },
    });

    res.status(200).json({
      message: 'updated succesfully',
      project: mapProject(updated),
    });
  } catch (err: any) {
    res.status(500).json({ message: 'error updating projects' });
  }
};
