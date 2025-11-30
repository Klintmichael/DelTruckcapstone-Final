import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and API key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase is configured
const isConfigured = !!(supabaseUrl && supabaseAnonKey);

if (!isConfigured) {
  console.log('ℹ️ Supabase environment variables are not set. Using localStorage fallback.');
  console.log('💡 To enable Supabase, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file');
}

// Create Supabase client only if configured, otherwise create a dummy client
export const supabase = isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false, // We're using our own auth system
        autoRefreshToken: false,
      },
    })
  : null;

// Helper functions for data transformation

// Transform database user to app user format
export const transformUserFromDB = (dbUser) => {
  if (!dbUser) return null;
  return {
    id: dbUser.id,
    username: dbUser.username,
    password: dbUser.password, // Keep password for login (not secure, but matches current system)
    email: dbUser.email,
    fullName: dbUser.full_name,
    fathersName: dbUser.fathers_name || null,
    role: dbUser.role,
    gender: dbUser.gender,
    birthday: dbUser.birthday,
    phone: dbUser.phone,
    address: dbUser.address,
    religion: dbUser.religion,
    maritalStatus: dbUser.marital_status,
    nationality: dbUser.nationality,
    education: dbUser.education,
    experience: dbUser.experience,
    bio: dbUser.bio,
    picture: dbUser.picture,
    driverLicenseFront: dbUser.driver_license_front,
    driverLicenseBack: dbUser.driver_license_back,
    status: dbUser.status,
    createdAt: dbUser.created_at,
    updatedAt: dbUser.updated_at,
  };
};

// Transform app user to database format
export const transformUserToDB = (appUser) => {
  if (!appUser) return null;
  return {
    username: appUser.username,
    password: appUser.password,
    email: appUser.email,
    full_name: appUser.fullName,
    fathers_name: appUser.fathersName || null,
    role: appUser.role,
    gender: appUser.gender,
    birthday: appUser.birthday,
    phone: appUser.phone,
    address: appUser.address,
    religion: appUser.religion,
    marital_status: appUser.maritalStatus,
    nationality: appUser.nationality,
    education: appUser.education,
    experience: appUser.experience,
    bio: appUser.bio,
    picture: appUser.picture,
    driver_license_front: appUser.driverLicenseFront,
    driver_license_back: appUser.driverLicenseBack,
    status: appUser.status || 'active',
  };
};

// Transform database order to app order format
export const transformOrderFromDB = (dbOrder) => {
  if (!dbOrder) return null;
  return {
    id: dbOrder.id,
    customerName: dbOrder.customer_name,
    customerPhone: dbOrder.customer_phone,
    customerAddress: dbOrder.customer_address,
    productName: dbOrder.product_name,
    quantity: dbOrder.quantity,
    driverName: dbOrder.driver_name,
    helperName: dbOrder.helper_name,
    status: dbOrder.status,
    qrCode: dbOrder.qr_code,
    createdAt: dbOrder.created_at,
    updatedAt: dbOrder.updated_at,
  };
};

// Transform app order to database format
export const transformOrderToDB = (appOrder) => {
  if (!appOrder) return null;
  return {
    id: appOrder.id,
    customer_name: appOrder.customerName,
    customer_phone: appOrder.customerPhone,
    customer_address: appOrder.customerAddress,
    product_name: appOrder.productName,
    quantity: appOrder.quantity,
    driver_name: appOrder.driverName,
    helper_name: appOrder.helperName,
    status: appOrder.status,
    qr_code: appOrder.qrCode,
  };
};

// Transform database delivery to app delivery format
export const transformDeliveryFromDB = (dbDelivery) => {
  if (!dbDelivery) return null;
  return {
    id: dbDelivery.id,
    orderId: dbDelivery.order_id,
    customerName: dbDelivery.customer_name,
    customerPhone: dbDelivery.customer_phone,
    customerAddress: dbDelivery.customer_address,
    productName: dbDelivery.product_name,
    quantity: dbDelivery.quantity,
    driverName: dbDelivery.driver_name,
    helperName: dbDelivery.helper_name,
    proofOfDelivery: dbDelivery.proof_of_delivery,
    submittedBy: dbDelivery.submitted_by,
    submittedAt: dbDelivery.submitted_at,
    verifiedAt: dbDelivery.verified_at,
    verificationNotes: dbDelivery.verification_notes,
    status: dbDelivery.status,
    createdAt: dbDelivery.created_at,
    updatedAt: dbDelivery.updated_at,
  };
};

// Transform app delivery to database format
export const transformDeliveryToDB = (appDelivery) => {
  if (!appDelivery) return null;
  return {
    id: appDelivery.id,
    order_id: appDelivery.orderId,
    customer_name: appDelivery.customerName,
    customer_phone: appDelivery.customerPhone,
    customer_address: appDelivery.customerAddress,
    product_name: appDelivery.productName,
    quantity: appDelivery.quantity,
    driver_name: appDelivery.driverName,
    helper_name: appDelivery.helperName,
    proof_of_delivery: appDelivery.proofOfDelivery,
    submitted_by: appDelivery.submittedBy,
    submitted_at: appDelivery.submittedAt,
    verified_at: appDelivery.verifiedAt,
    verification_notes: appDelivery.verificationNotes,
    status: appDelivery.status,
  };
};

// Transform database pending verification to app format
export const transformPendingVerificationFromDB = (dbVerification) => {
  if (!dbVerification) return null;
  return {
    id: dbVerification.id,
    orderId: dbVerification.order_id,
    customerName: dbVerification.customer_name,
    customerPhone: dbVerification.customer_phone,
    customerAddress: dbVerification.customer_address,
    productName: dbVerification.product_name,
    quantity: dbVerification.quantity,
    driverName: dbVerification.driver_name,
    helperName: dbVerification.helper_name,
    proofOfDelivery: dbVerification.proof_of_delivery,
    submittedBy: dbVerification.submitted_by,
    submittedAt: dbVerification.submitted_at,
    status: dbVerification.status,
    createdAt: dbVerification.created_at,
    updatedAt: dbVerification.updated_at,
  };
};

// Transform app pending verification to database format
export const transformPendingVerificationToDB = (appVerification) => {
  if (!appVerification) return null;
  return {
    id: appVerification.id,
    order_id: appVerification.orderId,
    customer_name: appVerification.customerName,
    customer_phone: appVerification.customerPhone,
    customer_address: appVerification.customerAddress,
    product_name: appVerification.productName,
    quantity: appVerification.quantity,
    driver_name: appVerification.driverName,
    helper_name: appVerification.helperName,
    proof_of_delivery: appVerification.proofOfDelivery,
    submitted_by: appVerification.submittedBy,
    submitted_at: appVerification.submittedAt,
    status: appVerification.status,
  };
};

// Transform database notification to app format
export const transformNotificationFromDB = (dbNotification) => {
  if (!dbNotification) return null;
  return {
    id: dbNotification.id,
    type: dbNotification.type,
    message: dbNotification.message,
    orderId: dbNotification.order_id,
    recipientRole: dbNotification.recipient_role,
    recipientName: dbNotification.recipient_name,
    recipientUsername: dbNotification.recipient_username,
    read: dbNotification.read,
    createdAt: dbNotification.created_at,
    updatedAt: dbNotification.updated_at,
  };
};

// Transform app notification to database format
export const transformNotificationToDB = (appNotification) => {
  if (!appNotification) return null;
  return {
    id: appNotification.id,
    type: appNotification.type,
    message: appNotification.message,
    order_id: appNotification.orderId,
    recipient_role: appNotification.recipientRole,
    recipient_name: appNotification.recipientName,
    recipient_username: appNotification.recipientUsername,
    read: appNotification.read || false,
  };
};

// Transform database contact info to app format
export const transformContactInfoFromDB = (dbContactInfo) => {
  if (!dbContactInfo) return null;
  return {
    phone: dbContactInfo.phone || '',
    email: dbContactInfo.email || '',
    website: dbContactInfo.website || '',
    facebook: dbContactInfo.facebook || '',
    instagram: dbContactInfo.instagram || '',
    twitter: dbContactInfo.twitter || '',
    address: dbContactInfo.address || '',
  };
};

// Transform app contact info to database format
export const transformContactInfoToDB = (appContactInfo) => {
  if (!appContactInfo) return null;
  return {
    id: 'main',
    phone: appContactInfo.phone || '',
    email: appContactInfo.email || '',
    website: appContactInfo.website || '',
    facebook: appContactInfo.facebook || '',
    instagram: appContactInfo.instagram || '',
    twitter: appContactInfo.twitter || '',
    address: appContactInfo.address || '',
  };
};

export default supabase;

