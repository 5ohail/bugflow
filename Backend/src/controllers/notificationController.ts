import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/db';

// @desc    Get all notifications for logged-in user
// @route   GET /api/notifications
export const getNotifications = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const notifications = await prisma.notification.findMany({
      where: { recipientId: req.user.id },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const mappedNotifications = await Promise.all(
      notifications.map(async (notif) => {
        let relatedEntity: any = null;

        // Programmatically resolve dynamic reference
        if (notif.onModel === 'Bug') {
          const bug = await prisma.bug.findUnique({
            where: { id: notif.relatedEntityId },
            select: {
              id: true,
              title: true,
              status: true,
              bugId: true,
            },
          });
          if (bug) {
            relatedEntity = {
              ...bug,
              _id: bug.id,
            };
          }
        } else if (notif.onModel === 'Project') {
          const project = await prisma.project.findUnique({
            where: { id: notif.relatedEntityId },
            select: {
              id: true,
              name: true,
              status: true,
              projectCode: true,
            },
          });
          if (project) {
            relatedEntity = {
              ...project,
              _id: project.id,
            };
          }
        }

        return {
          _id: notif.id,
          recipient: notif.recipientId,
          sender: notif.sender
            ? {
                _id: notif.sender.id,
                fullName: notif.sender.fullName,
                email: notif.sender.email,
                name: notif.sender.fullName, // Map fullName to name for frontend compatibility
              }
            : null,
          type: notif.type,
          title: notif.title,
          content: notif.content,
          onModel: notif.onModel,
          relatedEntity,
          isRead: notif.isRead,
          createdAt: notif.createdAt,
        };
      })
    );

    res.status(200).json(mappedNotifications);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mark a specific notification as read
// @route   PUT /api/notifications/:id/read
export const markAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { id } = req.params;
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Ensure user owns this notification
    if (notification.recipientId !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.status(200).json({
      ...updated,
      _id: updated.id,
      recipient: updated.recipientId,
      sender: updated.senderId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
export const markAllRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await prisma.notification.updateMany({
      where: {
        recipientId: req.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
export const deleteNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { id } = req.params;
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification || notification.recipientId !== req.user.id) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await prisma.notification.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Notification removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
