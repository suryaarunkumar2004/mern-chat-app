const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Group = require('../models/Group');
const Message = require('../models/Message');
const { v4: uuidv4 } = require('uuid');

router.post('/create', verifyToken, async (req, res) => {
  try {
    const { name, description, isPrivate, approvalRequired } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const group = new Group({
      name,
      description: description || '',
      creator: req.user.username,
      admins: [req.user.username],
      members: [{ username: req.user.username, role: 'admin' }],
      isPrivate: isPrivate || false,
      approvalRequired: approvalRequired || false,
      inviteLink: uuidv4(),
      inviteLinkExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await group.save();

    const systemMsg = {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${req.user.username} created the group "${name}"`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    };

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', systemMsg);

    res.status(201).json({ success: true, group });
  } catch (err) {
    console.error('Create group error:', err);
    res.status(500).json({ error: 'Failed to create group' });
  }
});

router.get('/all', verifyToken, async (req, res) => {
  try {
    const groups = await Group.find({
      $or: [
        { isPrivate: false },
        { 'members.username': req.user.username },
        { 'pendingRequests.username': req.user.username },
      ]
    });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get groups' });
  }
});

router.get('/:groupId', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get group' });
  }
});

router.post('/:groupId/join', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (group.members.some(m => m.username === req.user.username)) {
      return res.status(400).json({ error: 'Already a member' });
    }

    if (group.approvalRequired) {
      if (!group.pendingRequests.some(p => p.username === req.user.username)) {
        group.pendingRequests.push({ username: req.user.username });
        await group.save();
        return res.json({ 
          success: true, 
          message: 'Join request sent. Waiting for approval.',
          pending: true 
        });
      }
      return res.status(400).json({ error: 'Join request already pending' });
    }

    group.members.push({ username: req.user.username, role: 'member' });
    await group.save();

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${req.user.username} joined the group`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    });

    res.json({ success: true, group });
  } catch (err) {
    res.status(500).json({ error: 'Failed to join group' });
  }
});

router.post('/:groupId/members', verifyToken, async (req, res) => {
  try {
    const { username } = req.body;
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!group.admins.includes(req.user.username)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (group.members.some(m => m.username === username)) {
      return res.status(400).json({ error: 'Already a member' });
    }

    group.members.push({ username, role: 'member' });
    await group.save();

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${username} was added to the group by ${req.user.username}`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    });

    res.json({ success: true, group });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add member' });
  }
});

router.delete('/:groupId/members/:username', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!group.admins.includes(req.user.username)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    group.members = group.members.filter(m => m.username !== req.params.username);
    await group.save();

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${req.params.username} was removed from the group by ${req.user.username}`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

router.post('/:groupId/members/:username/admin', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!group.admins.includes(req.user.username)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const member = group.members.find(m => m.username === req.params.username);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    member.role = 'admin';
    if (!group.admins.includes(req.params.username)) {
      group.admins.push(req.params.username);
    }
    await group.save();

    res.json({ success: true, group });
  } catch (err) {
    res.status(500).json({ error: 'Failed to make admin' });
  }
});

router.post('/:groupId/leave', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    group.members = group.members.filter(m => m.username !== req.user.username);
    group.admins = group.admins.filter(a => a !== req.user.username);
    await group.save();

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${req.user.username} left the group`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to leave group' });
  }
});

router.post('/:groupId/invite', verifyToken, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!group.admins.includes(req.user.username)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    group.inviteLink = uuidv4();
    group.inviteLinkExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await group.save();

    res.json({ 
      success: true, 
      inviteLink: `${process.env.CLIENT_URL}/join-group/${group.inviteLink}` 
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate invite link' });
  }
});

router.post('/join/:inviteLink', verifyToken, async (req, res) => {
  try {
    const group = await Group.findOne({ 
      inviteLink: req.params.inviteLink,
      inviteLinkExpiry: { $gt: new Date() }
    });

    if (!group) {
      return res.status(404).json({ error: 'Invalid or expired invite link' });
    }

    if (group.members.some(m => m.username === req.user.username)) {
      return res.status(400).json({ error: 'Already a member' });
    }

    group.members.push({ username: req.user.username, role: 'member' });
    await group.save();

    const io = req.app.get('io');
    io.to(`group_${group._id}`).emit('receive_message', {
      _id: new mongoose.Types.ObjectId().toString(),
      username: 'System',
      text: `${req.user.username} joined the group via invite link`,
      room: `group_${group._id}`,
      createdAt: new Date(),
    });

    res.json({ success: true, group });
  } catch (err) {
    res.status(500).json({ error: 'Failed to join group' });
  }
});

router.put('/:groupId', verifyToken, async (req, res) => {
  try {
    const { name, description, isPrivate, approvalRequired, adminOnlyMode } = req.body;
    const group = await Group.findById(req.params.groupId);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!group.admins.includes(req.user.username)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (isPrivate !== undefined) group.isPrivate = isPrivate;
    if (approvalRequired !== undefined) group.approvalRequired = approvalRequired;
    if (adminOnlyMode !== undefined) group.adminOnlyMode = adminOnlyMode;

    await group.save();
    res.json({ success: true, group });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update group' });
  }
});

module.exports = router;
