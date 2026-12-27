
import { createEnquiry, validateEnquiryPayload } from '../services/enquiryService.js';

export async function createEnquiryController(req, res, next) {
  try {
    const validation = validateEnquiryPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const enquiry = await createEnquiry({ ...validation.data, buyer: req.user?._id || null });

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted and saved successfully.',
      enquiry,
    });
  } catch (error) {
    return next(error);
  }
}
