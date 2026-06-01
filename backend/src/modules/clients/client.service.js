import Client from "../../models/Client.model.js";
import { ApiError } from "../../utils/ApiError.js";

const generateClientCode = async () => {
  const count = await Client.countDocuments();
  return `CLT-${String(count + 1).padStart(5, "0")}`;
};

export const getClients = async ({ page, limit, search, status }) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { clientName: regex },
      { clientCode: regex },
      { location: regex },
      { coordinatorName: regex },
      { coordinatorEmail: regex },
    ];
  }

  const skip = (page - 1) * limit;

  const [clients, total] = await Promise.all([
    Client.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "firstName lastName email"),
    Client.countDocuments(filter),
  ]);

  return {
    clients,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getClientById = async (id) => {
  const client = await Client.findById(id).populate(
    "createdBy",
    "firstName lastName email"
  );

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  return client;
};

export const createClient = async (data, userId) => {
  const clientCode = await generateClientCode();

  const client = await Client.create({
    clientCode,
    clientName: data.clientName.trim(),
    location: data.location.trim(),
    coordinatorName: data.coordinatorName.trim(),
    coordinatorEmail: data.coordinatorEmail.trim().toLowerCase(),
    coordinatorPhone: data.coordinatorPhone.trim(),
    notes: data.notes?.trim() || "",
    status: "active",
    createdBy: userId,
  });

  return client;
};

export const updateClient = async (id, data) => {
  const client = await Client.findById(id);

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  if (data.clientName !== undefined) client.clientName = data.clientName.trim();
  if (data.location !== undefined) client.location = data.location.trim();
  if (data.coordinatorName !== undefined) {
    client.coordinatorName = data.coordinatorName.trim();
  }
  if (data.coordinatorEmail !== undefined) {
    client.coordinatorEmail = data.coordinatorEmail.trim().toLowerCase();
  }
  if (data.coordinatorPhone !== undefined) {
    client.coordinatorPhone = data.coordinatorPhone.trim();
  }
  if (data.status !== undefined) client.status = data.status;
  if (data.notes !== undefined) client.notes = data.notes.trim();

  await client.save();
  return client;
};

export const deleteClient = async (id) => {
  const client = await Client.findByIdAndDelete(id);

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  return client;
};
