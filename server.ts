import express from 'express';
import 'dotenv/config';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import cron from 'node-cron';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'lucky-spin-secret-key-123';
const MONGO_URI = process.env.MONGO_URI;

// User Schema
const userSchema = new mongoose.Schema({
  id: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  displayName: String,
  avatar: String,
  password: { type: String, required: true },
  balance: { type: Number, default: 0 },
  totalDeposits: { type: Number, default: 0 },
  totalWithdrawals: { type: Number, default: 0 },
  totalBets: { type: Number, default: 0 },
  exp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  winStreak: { type: Number, default: 0 },
  betsToday: { type: Number, default: 0 },
  dailyNetLoss: { type: Number, default: 0 },
  lastSpin: Number,
  lastLogin: String,
  isAdmin: { type: Boolean, default: false },
  demoBalance: { type: Number, default: 10000 },
  walletMode: { type: String, default: 'real' },
  envelopesClaimed: [String],
  tasks: {
    dailyLogin: { completed: Boolean, claimed: Boolean, reward: Number },
    place10Bets: { progress: Number, goal: Number, claimed: Boolean, reward: Number },
    winStreak3: { progress: Number, goal: Number, claimed: Boolean, reward: Number }
  },
  history: [{
    id: Number,
    type: { type: String },
    amount: Number,
    description: String,
    time: String
  }]
});

const User = mongoose.model('User', userSchema);

// Payment Settings Schema
const paymentSettingsSchema = new mongoose.Schema({
  upiId: { type: String, default: 'luckyaviator@upi' },
  qrCodeUrl: { type: String, default: 'https://placehold.co/400x400?text=Deposit+QR' }
});

const PaymentSettings = mongoose.model('PaymentSettings', paymentSettingsSchema);

// Transaction Request Schema (Deposits & Withdrawals)
const transactionRequestSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userPhone: { type: String, required: true },
  userName: String,
  type: { type: String, enum: ['deposit', 'withdrawal'], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  utr: String,
  screenshot: String, // Base64 or URL
  bankDetails: {
    upiId: String,
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    holderName: String
  },
  timestamp: { type: String, default: () => new Date().toISOString() },
  processedAt: String,
  notes: String
});

const TransactionRequest = mongoose.model('TransactionRequest', transactionRequestSchema);

async function startServer() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('Successfully connected to MongoDB');
      
      // Seed default user if not exists
      const defaultPhone = '9876543210';
      const existingDefault = await User.findOne({ phone: defaultPhone });
      if (!existingDefault) {
        const hashedDefaultPwd = await bcrypt.hash('password123', 10);
        const defaultUser = new User({
          id: 'LUCKY_8821',
          phone: defaultPhone,
          displayName: 'Admin User',
          password: hashedDefaultPwd,
          balance: 10000.00,
          totalDeposits: 5000.00,
          totalWithdrawals: 2000.00,
          totalBets: 15000.00,
          exp: 450,
          level: 4,
          isAdmin: true,
          lastLogin: new Date().toISOString().split('T')[0],
          tasks: {
            dailyLogin: { completed: true, claimed: false, reward: 5 },
            place10Bets: { progress: 0, goal: 10, claimed: false, reward: 20 },
            winStreak3: { progress: 0, goal: 3, claimed: false, reward: 50 }
          }
        });
        await defaultUser.save();
        console.log('Default test user seeded');
      }

      // Seed Payment Settings
      const settings = await PaymentSettings.findOne();
      if (!settings) {
        await PaymentSettings.create({
          upiId: 'luckyaviator@upi',
          qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=luckyaviator@upi&pn=LuckyAviator&am=0&cu=INR'
        });
        console.log('Default payment settings seeded');
      }
    } catch (err) {
      console.error('MongoDB connection error:', err);
    }
  } else {
    console.warn('MONGO_URI not found in environment. Running without persistent database.');
  }

  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  app.use(cookieParser());

  const PORT = 3000;

  // Auth Middleware
  const authenticate = async (req: any, res: any, next: any) => {
    let token = req.cookies.token;
    
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const user = await User.findOne({ phone: decoded.phone });
      if (!user) return res.status(401).json({ error: 'User not found' });
      
      req.userPhone = decoded.phone;
      req.user = user; 
      next();
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  const adminOnly = (req: any, res: any, next: any) => {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }
    next();
  };

  // Auth Routes
  app.post('/api/auth/signup', async (req, res) => {
    const { phone, password } = req.body;
    const existingUser = await User.findOne({ phone });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      id: `DEKU_${Math.floor(1000 + Math.random() * 9000)}`,
      phone,
      displayName: `@User${phone.slice(-4)}`,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Deku1',
      password: hashedPassword,
      balance: 50, // Starting bonus
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalBets: 0,
      exp: 0,
      level: 1,
      winStreak: 0,
      betsToday: 0,
      dailyNetLoss: 0,
      lastSpin: null,
      lastLogin: new Date().toISOString().split('T')[0],
      demoBalance: 10000,
      walletMode: 'real',
      envelopesClaimed: [],
      tasks: {
        dailyLogin: { completed: true, claimed: false, reward: 5 },
        place10Bets: { progress: 0, goal: 10, claimed: false, reward: 20 },
        winStreak3: { progress: 0, goal: 3, claimed: false, reward: 50 }
      },
      history: [
        {
          id: Date.now(),
          type: 'bonus',
          amount: 50,
          description: 'Welcome Bonus Credited',
          time: new Date().toISOString()
        }
      ]
    });
    await newUser.save();
    const token = jwt.sign({ phone }, JWT_SECRET);
    res.cookie('token', token, { httpOnly: true }).json({ 
      token,
      user: { id: newUser.id, phone: newUser.phone, balance: newUser.balance } 
    });
  });

  const resetDailyTasksIfNewDay = (user: any) => {
    const today = new Date().toISOString().split('T')[0];
    if (user.lastLogin !== today) {
      user.lastLogin = today;
      user.betsToday = 0;
      user.winStreak = 0;
      user.dailyNetLoss = 0;
      user.tasks = {
        dailyLogin: { completed: true, claimed: false, reward: 5 },
        place10Bets: { progress: 0, goal: 10, claimed: false, reward: 20 },
        winStreak3: { progress: 0, goal: 3, claimed: false, reward: 50 }
      };
    }
  };

  app.post('/api/auth/login', async (req, res) => {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // Check for daily reset
    const today = new Date().toISOString().split('T')[0];
    if (user.lastLogin !== today) {
      user.lastLogin = today;
      user.betsToday = 0;
      user.winStreak = 0;
      user.dailyNetLoss = 0;
      user.tasks = {
        dailyLogin: { completed: true, claimed: false, reward: 5 },
        place10Bets: { progress: 0, goal: 10, claimed: false, reward: 20 },
        winStreak3: { progress: 0, goal: 3, claimed: false, reward: 50 }
      };
      await user.save();
    }

    const token = jwt.sign({ phone }, JWT_SECRET);
    res.cookie('token', token, { httpOnly: true }).json({ 
      token,
      user: { id: user.id, phone: user.phone, balance: user.balance } 
    });
  });

  app.get('/api/auth/me', authenticate, async (req: any, res) => {
    const user = req.user;
    if (user) {
      const today = new Date().toISOString().split('T')[0];
      if (user.lastLogin !== today) {
        user.lastLogin = today;
        user.betsToday = 0;
        user.winStreak = 0;
        user.dailyNetLoss = 0;
        user.tasks = {
          dailyLogin: { completed: true, claimed: false, reward: 5 },
          place10Bets: { progress: 0, goal: 10, claimed: false, reward: 20 },
          winStreak3: { progress: 0, goal: 3, claimed: false, reward: 50 }
        };
        await user.save();
      }
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token').json({ success: true });
  });

  // Profile Stats Route
  app.get('/api/profile', authenticate, (req: any, res) => {
    const user = req.user;
    res.json(user);
  });

  app.post('/api/profile/update', authenticate, async (req: any, res) => {
    const { displayName, avatar } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (displayName) user.displayName = displayName;
    if (avatar) user.avatar = avatar;

    await user.save();
    res.json({ success: true, user });
  });

  app.post('/api/tasks/claim', authenticate, async (req: any, res) => {
    const { taskId } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });

    const task = user.tasks[taskId];
    if (!task) return res.status(400).json({ error: 'Invalid task' });
    
    const isCompleted = taskId === 'dailyLogin' ? task.completed : (task.progress >= task.goal);
    if (!isCompleted) return res.status(400).json({ error: 'Task not completed' });
    if (task.claimed) return res.status(400).json({ error: 'Reward already claimed' });

    task.claimed = true;
    user.balance = Number((user.balance + task.reward).toFixed(2));
    
    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'bonus',
      amount: task.reward,
      description: `Task Reward: ${taskId}`,
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ balance: user.balance, user });
  });

  app.post('/api/wallet/bet', authenticate, async (req: any, res) => {
    let { amount } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (typeof amount === 'object' && amount !== null) amount = amount.amount;
    const betAmt = Number(amount);

    if (isNaN(betAmt) || betAmt <= 0) return res.status(400).json({ error: 'Invalid bet amount format' });
    if (user.balance < betAmt) return res.status(400).json({ error: 'Low Balance' });

    user.balance = Number((user.balance - betAmt).toFixed(2));
    user.totalBets += betAmt;
    user.betsToday = (user.betsToday || 0) + 1;
    user.dailyNetLoss = (user.dailyNetLoss || 0) + betAmt;
    
    // Update Task Progress
    if (user.tasks.place10Bets.progress < 10) {
      user.tasks.place10Bets.progress += 1;
    }

    user.exp += Math.floor(betAmt / 10);
    user.level = Math.floor(user.exp / 1000) + 1;
    
    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'bet',
      amount: betAmt,
      description: 'Game Bet',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ balance: user.balance, user });
  });

  app.post('/api/wallet/refund', authenticate, async (req: any, res) => {
    let { amount } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (typeof amount === 'object' && amount !== null) amount = amount.amount;
    const refundAmt = Number(amount);

    if (isNaN(refundAmt) || refundAmt <= 0) return res.status(400).json({ error: 'Invalid amount' });

    user.balance = Number((user.balance + refundAmt).toFixed(2));
    user.totalBets = Math.max(0, user.totalBets - refundAmt);
    user.betsToday = Math.max(0, (user.betsToday || 0) - 1);
    user.dailyNetLoss = Math.max(0, (user.dailyNetLoss || 0) - refundAmt);
    
    if (user.tasks.place10Bets.progress > 0) {
      user.tasks.place10Bets.progress -= 1;
    }

    user.exp = Math.max(0, user.exp - Math.floor(refundAmt / 10));
    user.level = Math.floor(user.exp / 1000) + 1;

    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'transfer',
      amount: refundAmt,
      description: 'Bet Refunded',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ balance: user.balance, user });
  });

  app.post('/api/wallet/win', authenticate, async (req: any, res) => {
    let { amount } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (typeof amount === 'object' && amount !== null) amount = amount.amount;
    const winAmt = Number(amount);

    if (isNaN(winAmt) || winAmt < 0) return res.status(400).json({ error: 'Invalid win amount format' });

    user.balance = Number((user.balance + winAmt).toFixed(2));
    user.dailyNetLoss = (user.dailyNetLoss || 0) - winAmt;
    
    // Win Streak Logic
    user.winStreak = (user.winStreak || 0) + 1;
    if (user.tasks.winStreak3.progress < 3) {
        user.tasks.winStreak3.progress = user.winStreak;
    }
    
    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'win',
      amount: winAmt,
      description: 'Game Win',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ balance: user.balance, user });
  });

  app.post('/api/wallet/deposit', authenticate, async (req: any, res) => {
    const { amount } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const depositAmt = parseFloat(amount);
    if (isNaN(depositAmt) || depositAmt <= 0) return res.status(400).json({ error: 'Invalid amount' });

    user.balance += depositAmt;
    user.totalDeposits += depositAmt;
    await user.save();
    res.json({ balance: user.balance });
  });

  // Payment Settings APIs
  app.get('/api/payment/settings', async (req, res) => {
    const settings = await PaymentSettings.findOne();
    res.json(settings);
  });

  app.post('/api/admin/payment/settings', authenticate, adminOnly, async (req, res) => {
    const { upiId, qrCodeUrl } = req.body;
    let settings = await PaymentSettings.findOne();
    if (!settings) settings = new PaymentSettings();
    
    if (upiId) settings.upiId = upiId;
    if (qrCodeUrl) settings.qrCodeUrl = qrCodeUrl;
    
    await settings.save();
    res.json(settings);
  });

  // User Transaction Requests (Deposit/Withdrawal)
  app.post('/api/transaction/request', authenticate, async (req: any, res) => {
    const { type, amount, utr, screenshot, bankDetails } = req.body;
    const user = req.user;

    const requestAmt = Number(amount);
    if (isNaN(requestAmt) || requestAmt <= 0) return res.status(400).json({ error: 'Invalid amount' });

    if (type === 'withdrawal') {
      if (requestAmt < 200) return res.status(400).json({ error: 'Minimum withdrawal is ₹200' });
      if (user.balance < requestAmt) return res.status(400).json({ error: 'Insufficient balance for withdrawal' });
      
      // Deduct balance instantly for withdrawal request? 
      // Usually better to block it.
      user.balance = Number((user.balance - requestAmt).toFixed(2));
      await user.save();
    }

    const newRequest = new TransactionRequest({
      userId: user.id,
      userPhone: user.phone,
      userName: user.displayName,
      type,
      amount: requestAmt,
      utr,
      screenshot,
      bankDetails,
      status: 'pending'
    });

    await newRequest.save();
    res.json({ success: true, request: newRequest, balance: user.balance });
  });

  app.get('/api/transaction/my-requests', authenticate, async (req: any, res) => {
    const requests = await TransactionRequest.find({ userPhone: req.userPhone }).sort({ timestamp: -1 });
    res.json(requests);
  });

  // Admin Transaction Management
  app.get('/api/admin/transactions', authenticate, adminOnly, async (req, res) => {
    const requests = await TransactionRequest.find().sort({ timestamp: -1 });
    res.json(requests);
  });

  app.post('/api/admin/transaction/action', authenticate, adminOnly, async (req, res) => {
    const { requestId, action, notes } = req.body; // action: 'approve' or 'reject'
    
    const request = await TransactionRequest.findById(requestId);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ error: 'Request already processed' });

    const user = await User.findOne({ phone: request.userPhone });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (action === 'approve') {
      request.status = 'approved';
      if (request.type === 'deposit') {
        user.balance = Number((user.balance + request.amount).toFixed(2));
        user.totalDeposits += request.amount;
        user.history.unshift({
          id: Date.now(),
          type: 'deposit',
          amount: request.amount,
          description: 'Deposit Approved (Manual)',
          time: new Date().toISOString()
        });
      } else {
        // Withdrawal was already deducted at request time to prevent double spending
        user.totalWithdrawals += request.amount;
        user.history.unshift({
          id: Date.now(),
          type: 'withdrawal',
          amount: request.amount,
          description: 'Withdrawal Approved',
          time: new Date().toISOString()
        });
      }
    } else {
      request.status = 'rejected';
      if (request.type === 'withdrawal') {
        // Refund balance if withdrawal rejected
        user.balance = Number((user.balance + request.amount).toFixed(2));
      }
    }

    request.processedAt = new Date().toISOString();
    request.notes = notes;
    
    await request.save();
    await user.save();
    
    res.json({ success: true, request });
  });

  // Wallet Switcher
  app.post('/api/wallet/mode', authenticate, async (req: any, res) => {
    const { mode } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.walletMode = mode === 'demo' ? 'demo' : 'real';
    await user.save();
    res.json({ user });
  });

  // Red Envelope (Lifafa) System
  let activeEnvelopes: any[] = [];
  
  app.post('/api/lifafa/create', authenticate, (req: any, res) => {
    // Logic for system/admin to drop an envelope
    const newEnvelope = {
      id: Date.now(),
      amount: Math.floor(Math.random() * 50) + 10,
      maxClaims: 10,
      claimedBy: []
    };
    activeEnvelopes.push(newEnvelope);
    res.json(newEnvelope);
  });

  app.post('/api/lifafa/claim', authenticate, async (req: any, res) => {
    const { envelopeId } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });

    const env = activeEnvelopes.find(e => e.id === envelopeId);
    if (!env) return res.status(404).json({ error: 'Envelope not found or expired' });
    if (env.claimedBy.includes(user.phone)) return res.status(400).json({ error: 'Already claimed' });
    if (env.claimedBy.length >= env.maxClaims) return res.status(400).json({ error: 'Envelope fully claimed' });

    env.claimedBy.push(user.phone);
    const win = Math.floor(env.amount / env.maxClaims); // Simple split for now
    user.balance += win;
    
    user.history.unshift({
      id: Date.now(),
      type: 'bonus',
      amount: win,
      description: 'Lifafa Claim Bonus',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ win, user });
  });

  // Daily Spin Route
  app.post('/api/daily-spin', authenticate, async (req: any, res) => {
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });

    const now = Date.now();
    const cooldown = 24 * 60 * 60 * 1000;
    if (user.lastSpin && (now - user.lastSpin < cooldown)) {
      const remaining = cooldown - (now - user.lastSpin);
      return res.status(400).json({ error: `Please wait ${Math.ceil(remaining / (60 * 60 * 1000))} hours for your next spin.` });
    }

    // Rewards: ₹1, ₹2, ₹5, ₹10
    const rewards = [1, 1, 1, 1, 2, 2, 2, 5, 5, 10];
    const winAmount = rewards[Math.floor(Math.random() * rewards.length)];

    user.lastSpin = now;
    user.balance = Number((user.balance + winAmount).toFixed(2));

    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'bonus',
      amount: winAmount,
      description: 'Daily Spin Reward',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ winAmount, balance: user.balance, user });
  });

  // Rebate Route
  app.post('/api/rebate/claim', authenticate, async (req: any, res) => {
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.dailyNetLoss < 500) {
      return res.status(400).json({ error: 'Daily loss threshold (₹500) not reached.' });
    }

    const rebateAmount = 50;
    user.balance = Number((user.balance + rebateAmount).toFixed(2));
    user.dailyNetLoss = 0; // Reset after claim

    if (!user.history) user.history = [];
    user.history.unshift({
      id: Date.now(),
      type: 'bonus',
      amount: rebateAmount,
      description: 'Comeback Rebate Bonus',
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ rebateAmount, balance: user.balance, user });
  });

  // Game State: Number Hit
  let numberHitState = {
    roundId: Date.now(),
    status: 'betting', // 'betting', 'drawing'
    lastWinningNumber: null as number | null,
    history: [] as { number: number, drawTime: string }[],
    bets: {} as Record<number, number>, // number -> total amount
    userBets: [] as { number: number, amount: number, userPhone: string, timestamp: number }[],
  };

  // Helper to calculate time until 10:00 PM (22:00)
  const getTimeUntilDraw = () => {
    const now = new Date();
    const drawTime = new Date();
    drawTime.setHours(22, 0, 0, 0);
    
    if (now > drawTime) {
      drawTime.setDate(drawTime.getDate() + 1);
    }
    
    return Math.floor((drawTime.getTime() - now.getTime()) / 1000);
  };

  // Cron Job for Daily Draw at 10:00 PM
  cron.schedule('0 22 * * *', () => {
    console.log('Running Daily Draw for Number Hit...');
    numberHitState.status = 'drawing';
    io.emit('number_hit:drawing', { status: 'drawing' });

    // Wait 5 minutes before finalizing (simulation of "Drawing Winner...")
    setTimeout(() => {
      const numbers = Array.from({ length: 99 }, (_, i) => i + 1);
      let minAmount = Infinity;
      let candidates: number[] = [];

      numbers.forEach(n => {
        const amt = numberHitState.bets[n] || 0;
        if (amt < minAmount) {
          minAmount = amt;
          candidates = [n];
        } else if (amt === minAmount) {
          candidates.push(n);
        }
      });

      const winner = candidates[Math.floor(Math.random() * candidates.length)];
      numberHitState.lastWinningNumber = winner;
      
      // Update Draw History
      numberHitState.history.unshift({
        number: winner,
        drawTime: new Date().toISOString()
      });
      if (numberHitState.history.length > 7) numberHitState.history.pop();
      
      // Reward Winners
      const rewardWinners = async () => {
        for (const bet of numberHitState.userBets) {
          if (bet.number === winner) {
            const user = await User.findOne({ phone: bet.userPhone });
            if (user) {
              const winAmount = bet.amount * 92;
              user.balance = Number((user.balance + winAmount).toFixed(2));
              user.history.unshift({
                id: Date.now(),
                type: 'win',
                amount: winAmount,
                description: `1-99 Win: Number ${winner}`,
                time: new Date().toISOString()
              });
              await user.save();
            }
          }
        }
      };
      
      rewardWinners();

      io.emit('number_hit:result', {
        winner,
        history: numberHitState.history
      });

      // Reset for next day after a short delay
      setTimeout(() => {
        numberHitState.roundId = Date.now();
        numberHitState.status = 'betting';
        numberHitState.bets = {};
        numberHitState.userBets = [];
        io.emit('number_hit:new_round', {
          roundId: numberHitState.roundId
        });
      }, 60000); // 1 minute pause after result
    }, 5 * 60 * 1000); // 5 minutes "Drawing..." logic
  });

  // Online Users
  let onlineUsers = 1458; // Base fake number
  const getOnlineCount = () => onlineUsers + io.engine.clientsCount;

  // Chat History
  const chatHistory: any[] = [
    { id: 1, userId: 'Admin', user: 'Admin', message: 'Welcome to Deku Lottery! Good luck to all players.', time: '12:00', socketId: 'server' }
  ];

  // Game Loop for general state updates
  setInterval(() => {
    const timeLeft = getTimeUntilDraw();
    
    // Auto-disable bets 5 minutes before draw if not already drawing
    if (timeLeft <= 300 && numberHitState.status === 'betting') {
      numberHitState.status = 'drawing';
    }

    io.emit('game_tick', {
      numberHit: {
        timeLeft: timeLeft,
        status: numberHitState.status,
        lastWinningNumber: numberHitState.lastWinningNumber,
        history: numberHitState.history
      },
      onlineCount: getOnlineCount()
    });
  }, 1000);

  io.on('connection', (socket) => {
    socket.emit('init', {
      chatHistory: chatHistory.slice(-50),
      onlineCount: getOnlineCount(),
      numberHit: {
        lastWinningNumber: numberHitState.lastWinningNumber,
        timeLeft: getTimeUntilDraw(),
        status: numberHitState.status,
        history: numberHitState.history
      }
    });

    socket.on('chat:message', (data) => {
      const msg = {
        id: Date.now(),
        userId: data.userId || 'Guest',
        user: data.user || 'Guest',
        message: data.message,
        socketId: socket.id,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      chatHistory.push(msg);
      io.emit('chat:message', msg);
    });

    socket.on('number_hit:bet', (data) => {
      if (numberHitState.status === 'betting') {
        numberHitState.bets[data.number] = (numberHitState.bets[data.number] || 0) + data.amount;
        numberHitState.userBets.push({
            number: data.number,
            amount: data.amount,
            userPhone: data.phone,
            timestamp: Date.now()
        });
      }
    });
  });

  // Mines Game State (In-Memory per session)
  const activeMinesGames = new Map<string, {
    mines: number[],
    bet: number,
    revealed: number[],
    isGameOver: boolean,
    mineCount: number
  }>();

  app.post('/api/mines/start', authenticate, async (req: any, res) => {
    const { bet, mineCount } = req.body;
    const user = req.user;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (user.balance < bet) return res.status(400).json({ error: 'Low Balance' });
    if (mineCount < 1 || mineCount > 24) return res.status(400).json({ error: 'Invalid mine count' });

    user.balance = Number((user.balance - bet).toFixed(2));
    user.totalBets += bet;
    await user.save();

    // Generate Mines
    const mines: number[] = [];
    while (mines.length < mineCount) {
      const pos = Math.floor(Math.random() * 25);
      if (!mines.includes(pos)) mines.push(pos);
    }

    activeMinesGames.set(user.phone, {
      mines,
      bet,
      revealed: [],
      isGameOver: false,
      mineCount
    });

    res.json({ success: true, balance: user.balance });
  });

  app.post('/api/mines/pick', authenticate, (req: any, res) => {
    const { index } = req.body;
    const user = req.user;
    const game = activeMinesGames.get(user.phone);

    if (!game || game.isGameOver) return res.status(400).json({ error: 'No active game' });
    if (game.revealed.includes(index)) return res.status(400).json({ error: 'Already revealed' });

    game.revealed.push(index);

    if (game.mines.includes(index)) {
      game.isGameOver = true;
      res.json({ isMine: true, allMines: game.mines });
    } else {
      // Calculate Multiplier
      const total = 25;
      const mines = game.mineCount;
      const hits = game.revealed.length;
      
      const nCr = (n: number, r: number): number => {
        if (r < 0 || r > n) return 0;
        if (r === 0 || r === n) return 1;
        if (r > n / 2) r = n - r;
        let res = 1;
        for (let i = 1; i <= r; i++) res = res * (n - i + 1) / i;
        return res;
      };

      const prob = nCr(total - mines, hits) / nCr(total, hits);
      const multiplier = Number((0.97 / prob).toFixed(2)); // 3% house edge

      res.json({ isMine: false, multiplier });
    }
  });

  app.post('/api/mines/cashout', authenticate, async (req: any, res) => {
    const user = req.user;
    const game = activeMinesGames.get(user.phone);

    if (!game || game.isGameOver || game.revealed.length === 0) {
      return res.status(400).json({ error: 'Cannot cashout' });
    }

    const total = 25;
    const mines = game.mineCount;
    const hits = game.revealed.length;
    
    const nCr = (n: number, r: number): number => {
      if (r < 0 || r > n) return 0;
      if (r === 0 || r === n) return 1;
      if (r > n / 2) r = n - r;
      let res = 1;
      for (let i = 1; i <= r; i++) res = res * (n - i + 1) / i;
      return res;
    };

    const prob = nCr(total - mines, hits) / nCr(total, hits);
    const multiplier = Number((0.97 / prob).toFixed(2));
    const win = Number((game.bet * multiplier).toFixed(2));

    user.balance = Number((user.balance + win).toFixed(2));
    game.isGameOver = true;

    user.history.unshift({
      id: Date.now(),
      type: 'win',
      amount: win,
      description: `Mines Cashout (${game.mineCount} mines, ${hits} hits)`,
      time: new Date().toISOString()
    });

    await user.save();
    res.json({ success: true, win, balance: user.balance, multiplier });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
