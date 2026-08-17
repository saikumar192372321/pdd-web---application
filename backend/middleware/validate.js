import Joi from 'joi';

// Validation middleware factory
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message.replace(/['"]/g, ''));
    return res.status(400).json({ status: 'error', message: errors[0], errors });
  }
  next();
};

// --- Auth Schemas ---
export const registerSchema = validate(
  Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Name must be at least 2 characters',
      'any.required': 'Full name is required',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    phone: Joi.string()
      .pattern(/^[6-9]\d{9}$/)
      .required()
      .messages({
        'string.pattern.base': 'Please provide a valid 10-digit Indian mobile number',
        'any.required': 'Phone number is required',
      }),
    password: Joi.string().min(8).required().messages({
      'string.min': 'Password must be at least 8 characters',
      'any.required': 'Password is required',
    }),
  })
);

export const loginSchema = validate(
  Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  })
);

// --- Product Schemas ---
export const productSchema = validate(
  Joi.object({
    category_id: Joi.number().integer().positive().required(),
    name: Joi.string().min(2).max(255).required(),
    sku: Joi.string().min(2).max(100).required(),
    description: Joi.string().allow('', null),
    brand: Joi.string().allow('', null),
    price: Joi.number().positive().required().messages({
      'number.positive': 'Price must be a positive number',
    }),
    discount_price: Joi.number().positive().less(Joi.ref('price')).allow(null).messages({
      'number.less': 'Discount price must be less than regular price',
    }),
    stock: Joi.number().integer().min(0).required(),
    minimum_stock: Joi.number().integer().min(0).default(10),
    unit: Joi.string().required(),
    image: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive').default('active'),
  })
);

// --- Category Schemas ---
export const categorySchema = validate(
  Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().allow('', null),
    image_url: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive').default('active'),
  })
);

// --- Address Schemas ---
export const addressSchema = validate(
  Joi.object({
    name: Joi.string().min(2).max(100).required(),
    phone: Joi.string()
      .pattern(/^[6-9]\d{9}$/)
      .required()
      .messages({ 'string.pattern.base': 'Valid 10-digit mobile number required' }),
    address_line: Joi.string().min(5).required(),
    city: Joi.string().min(2).required(),
    state: Joi.string().min(2).required(),
    pincode: Joi.string()
      .pattern(/^\d{6}$/)
      .required()
      .messages({ 'string.pattern.base': 'Pincode must be 6 digits' }),
    is_default: Joi.boolean().default(false),
  })
);

// --- Coupon Schemas ---
export const couponSchema = validate(
  Joi.object({
    code: Joi.string().uppercase().min(3).max(50).required(),
    discount_type: Joi.string().valid('percentage', 'fixed').required(),
    discount_value: Joi.number().positive().required(),
    minimum_order: Joi.number().min(0).default(0),
    usage_limit: Joi.number().integer().positive().allow(null),
    expiry_date: Joi.date().greater('now').required().messages({
      'date.greater': 'Expiry date must be in the future',
    }),
    status: Joi.string().valid('active', 'inactive').default('active'),
  })
);

// --- Review Schemas ---
export const reviewSchema = validate(
  Joi.object({
    product_id: Joi.number().integer().positive().required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    review: Joi.string().min(5).max(1000).allow('', null),
  })
);

export default validate;
