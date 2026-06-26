import { ContactMessage } from '../models/ContactMessage.js';
import { notifyAsync, notifyNewContact } from '../utils/notifications.js';

export async function createContact(req, res, next) {
  try {
    const { name, phone, email, subject, message } = req.body;

    if (!name || !phone || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, email, and message are required',
      });
    }

    const contact = await ContactMessage.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      subject: subject?.trim() || '',
      message: message.trim(),
    });

    notifyAsync(() => notifyNewContact(contact));

    res.status(201).json({
      success: true,
      message: 'Message sent! We will get back to you soon.',
    });
  } catch (err) {
    next(err);
  }
}

export async function listContacts(req, res, next) {
  try {
    const contacts = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, data: contacts });
  } catch (err) {
    next(err);
  }
}
