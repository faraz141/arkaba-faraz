import Stripe from 'stripe';
import { connect } from "@/lib/mongodb/mongoose";
import { Member } from "@/lib/models/member.model";
import bcrypt from 'bcrypt';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  const body = await req.json();
  const { onlyIntent } = body;

  const amountMap = {
    full: 5000,
    affiliate: 2500,
    studentBT: 1000,
  };

  const selectedRole = (body.role || 'studentBT').toLowerCase();
  const amount = amountMap[selectedRole] ?? 1000;
  const email = body.email || 'placeholder@example.com';

  try {
    await connect();

    if (onlyIntent) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        payment_method_types: ['card', 'us_bank_account'],
        receipt_email: email,
        description: `Membership payment for ${selectedRole}`,
      });

      return Response.json({ clientSecret: paymentIntent.client_secret });
    }

    const isFormFilled =
      body.fullName &&
      body.email &&
      body.billingName &&
      body.billingAddress;

    if (isFormFilled) {
      const existing = await Member.findOne({ email: body.email });
      if (existing) {
        return Response.json({ error: 'User with this email already exists.' }, { status: 400 });
      }

      // 🔐 Hash the password before saving
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(body.password, saltRounds);

      const newMember = new Member({
        fullName: body.fullName,
        lastName: body.lastName || '',
        email: body.email,
        phone: body.phone || '',
        affiliation: body.affiliation || '',
        password: hashedPassword,
        role: selectedRole,
        billingName: body.billingName,
        billingAddress: body.billingAddress,
      });

      await newMember.save();
      return Response.json({ message: 'User registered successfully.' });
    }

    return Response.json({ error: 'Incomplete form data.' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
