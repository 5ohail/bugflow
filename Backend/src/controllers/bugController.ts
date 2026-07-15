import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/db';

// Helper to map Prisma Bug schema to Mongo-like shape expected by frontend
const mapBug = (bug: any) => {
  if (!bug) return null;
  const { project, ...rest } = bug;
  return {
    ...rest,
    _id: bug.id,
    projectId: project
      ? {
          _id: bug.projectId,
          name: project.name,
          projectCode: project.projectCode,
        }
      : bug.projectId,
    project: project ? project.name : undefined,
  };
};

// @desc    Get all bugs
// @route   GET /api/bugs
export const getBugs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bugs = await prisma.bug.findMany({
      include: {
        project: {
          select: {
            name: true,
            projectCode: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(bugs.map(mapBug));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new bug with auto-generated ID (e.g., ALP-101)
// @route   POST /api/bugs
// @access  Private
export const createBug = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, project, priority, severity, description } = req.body;

    // 1. Find the project by name or by ID (UUID)
    // We check both because the project field could be name or ID depending on the request source
    let foundProject = await prisma.project.findFirst({
      where: {
        OR: [
          { name: project },
          { id: project },
        ],
      },
    });

    if (!foundProject) {
      return res.status(404).json({ message: "Project not found" });
    }

    // 2. GENERATION ALGORITHM
    const prefix = (foundProject.projectCode || foundProject.name.substring(0, 3)).toUpperCase();
    
    // Generate a random 4-digit number
    const randomNumber = Math.floor(1000 + Math.random() * 9000);
    const generatedBugId = `${prefix}-${randomNumber}`;

    // 3. Create the bug with the generated ID and empty activity JSON array
    const newBug = await prisma.bug.create({
      data: {
        title,
        bugId: generatedBugId,
        projectId: foundProject.id,
        priority: priority || 'Medium',
        description,
        status: 'Open',
        activity: [], // Empty JSON array for activities
      },
      include: {
        project: {
          select: {
            name: true,
            projectCode: true,
          },
        },
      },
    });

    res.status(201).json(mapBug(newBug));
  } catch (err: any) {
    // Unique constraint violation (P2002)
    if (err.code === 'P2002') {
      return res.status(400).json({ message: "Conflict: Generated Bug ID already exists. Try again." });
    }
    res.status(400).json({ message: err.message });
  }
};

// @desc    Update bug status & Log Activity
// @route   PATCH /api/bugs/:id
// @access  Private
export const updateBugStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const bug = await prisma.bug.findUnique({
      where: { id },
    });

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }

    const oldStatus = bug.status;

    // Push the update to the activity array stored in the JSON column
    const activityArray = Array.isArray(bug.activity) ? [...bug.activity] : [];
    activityArray.push({
      action: 'Status Change',
      from: oldStatus,
      to: status,
      userName: req.user?.fullName || 'System',
      timestamp: new Date().toISOString(),
    });

    const updatedBug = await prisma.bug.update({
      where: { id },
      data: {
        status,
        activity: activityArray,
      },
      include: {
        project: {
          select: {
            name: true,
            projectCode: true,
          },
        },
      },
    });

    res.json(mapBug(updatedBug));
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get single bug details
// @route   GET /api/bugs/:id
export const getBugById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const bug = await prisma.bug.findUnique({
      where: { id },
      include: {
        project: {
          select: {
            name: true,
            projectCode: true,
          },
        },
      },
    });

    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    res.json(mapBug(bug));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete bug
// @route   DELETE /api/bugs/:id
// @access  Private
export const deleteBug = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.bug.delete({
      where: { id },
    });
    res.json({ message: 'Bug removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update bug details (title, description, status, priority)
// @route   POST /api/bugs/:id
export const updateBug = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority } = req.body;

    const existingBug = await prisma.bug.findUnique({ where: { id } });
    if (!existingBug) {
      return res.status(404).json({ message: "Bug not found" });
    }

    // Prepare activity log if status changed
    let activityArray = Array.isArray(existingBug.activity) ? [...existingBug.activity] : [];
    if (status && status !== existingBug.status) {
      activityArray.push({
        action: 'Status Change',
        from: existingBug.status,
        to: status,
        userName: req.user?.fullName || 'System',
        timestamp: new Date().toISOString(),
      });
    }

    const updatedBug = await prisma.bug.update({
      where: { id },
      data: {
        title: title !== undefined ? title : existingBug.title,
        description: description !== undefined ? description : existingBug.description,
        status: status !== undefined ? status : existingBug.status,
        priority: priority !== undefined ? priority : existingBug.priority,
        activity: activityArray,
      },
      include: {
        project: {
          select: {
            name: true,
            projectCode: true,
          },
        },
      },
    });

    res.status(200).json(mapBug(updatedBug));
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
