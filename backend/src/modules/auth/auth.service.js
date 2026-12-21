const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const { env } = require('../../config/env');
const { AppError } = require('../../middleware/errorHandler');

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

async function registerCandidate({ name, email, password }) {
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Public registration can only create CANDIDATE accounts.
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'CANDIDATE',
    },
  });

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
}

async function loginUser({ email, password, portal }) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (portal === 'ADMIN' && user.role !== 'ADMIN') {
    throw new AppError(403, 'Access denied. Administrator credentials are required.');
  }

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
}

module.exports = {
  registerCandidate,
  loginUser,
};
