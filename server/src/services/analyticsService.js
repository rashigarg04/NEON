import Enquiry from '../models/Enquiry.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const RANGE_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: null,
};

const ENQUIRY_STATUS_GROUPS = {
  pending: ['pending', 'submitted', 'under_review'],
  responded: ['responded', 'quoted'],
  accepted: ['accepted'],
  closed: ['closed'],
};

const ACTIVE_ORDER_STATUSES = [
  'Requested',
  'Under Review',
  'Confirmed',
  'Processing',
  'Shipped',
];

function getDateFilter(range) {
  const days = RANGE_DAYS[range] ?? 30;
  if (!days) return {};
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return { createdAt: { $gte: since } };
}

function mapEnquiryGroup(rawStatus) {
  return (
    Object.keys(ENQUIRY_STATUS_GROUPS).find((k) =>
      ENQUIRY_STATUS_GROUPS[k].includes(rawStatus)
    ) || 'pending'
  );
}

export async function getBuyerAnalytics(userId, range = '30d') {
  const dateFilter = getDateFilter(range);
  const enquiryFilter = { buyer: userId, ...dateFilter };
  const orderFilter = { buyer: userId, ...dateFilter };

  const [enquiries, orders, notifications] = await Promise.all([
    Enquiry.find(enquiryFilter)
      .select('productName status createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Order.find(orderFilter)
      .select('orderNumber productName status requestedQuantity unit createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Notification.find({ recipient: userId })
      .select('title message type link createdAt isRead')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const enquiryCounts = { pending: 0, responded: 0, accepted: 0, closed: 0 };
  for (const e of enquiries) {
    enquiryCounts[mapEnquiryGroup(e.status)] += 1;
  }

  const orderStatusCounts = {};
  let activeOrders = 0;
  for (const o of orders) {
    orderStatusCounts[o.status] = (orderStatusCounts[o.status] || 0) + 1;
    if (ACTIVE_ORDER_STATUSES.includes(o.status)) activeOrders += 1;
  }

  const enquiryBreakdown = [
    { label: 'Pending', count: enquiryCounts.pending },
    { label: 'Responded', count: enquiryCounts.responded },
    { label: 'Accepted', count: enquiryCounts.accepted },
    { label: 'Closed', count: enquiryCounts.closed },
  ];

  const orderBreakdown = Object.entries(orderStatusCounts).map(
    ([label, count]) => ({ label, count })
  );

  const recentActivity = [
    ...enquiries.slice(0, 4).map((e) => ({
      id: `enq-${e._id}`,
      kind: 'Enquiry',
      title: `${e.productName || 'General enquiry'} (${mapEnquiryGroup(e.status)})`,
      at: e.createdAt,
      link: '/enquiries',
    })),
    ...orders.slice(0, 4).map((o) => ({
      id: `ord-${o._id}`,
      kind: 'Order',
      title: `${o.orderNumber} · ${o.productName} (${o.status})`,
      at: o.createdAt,
      link: '/orders',
    })),
    ...notifications.slice(0, 4).map((n) => ({
      id: `not-${n._id}`,
      kind: 'Notification',
      title: n.title,
      at: n.createdAt,
      link: n.link || '/enquiries',
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  return {
    role: 'buyer',
    range: Object.hasOwn(RANGE_DAYS, range) ? range : '30d',
    summary: {
      totalEnquiries: enquiries.length,
      pendingEnquiries: enquiryCounts.pending,
      respondedEnquiries: enquiryCounts.responded,
      acceptedEnquiries: enquiryCounts.accepted,
      totalOrders: orders.length,
      activeOrders,
    },
    charts: {
      enquiryBreakdown,
      orderBreakdown,
    },
    recentActivity,
  };
}

export async function getSupplierAnalytics(userId, range = '30d') {
  const supplier = await Supplier.findOne({ owner: userId }).lean();
  if (!supplier) {
    return {
      role: 'supplier',
      hasSupplierProfile: false,
      range: Object.hasOwn(RANGE_DAYS, range) ? range : '30d',
      summary: {
        totalProducts: 0,
        activeProducts: 0,
        totalEnquiries: 0,
        pendingEnquiries: 0,
        respondedEnquiries: 0,
        totalOrders: 0,
        activeOrders: 0,
      },
      charts: {
        enquiryBreakdown: [],
        orderBreakdown: [],
        topProducts: [],
      },
      recentActivity: [],
    };
  }

  const dateFilter = getDateFilter(range);
  const products = await Product.find({ supplierId: supplier._id })
    .select('productName slug approvedForPublication viewCount enquiryCount createdAt')
    .lean();

  const productIds = products.map((p) => p._id);

  const [enquiries, orders] = await Promise.all([
    Enquiry.find({
      $or: [{ supplierId: supplier._id }, { productId: { $in: productIds } }],
      ...dateFilter,
    })
      .select('productName buyerName status createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Order.find({ supplier: supplier._id, ...dateFilter })
      .select('orderNumber productName status requestedQuantity unit createdAt')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const enquiryCounts = { pending: 0, responded: 0, accepted: 0, closed: 0 };
  for (const e of enquiries) {
    enquiryCounts[mapEnquiryGroup(e.status)] += 1;
  }

  const orderStatusCounts = {};
  let activeOrders = 0;
  for (const o of orders) {
    orderStatusCounts[o.status] = (orderStatusCounts[o.status] || 0) + 1;
    if (ACTIVE_ORDER_STATUSES.includes(o.status)) activeOrders += 1;
  }

  const topProducts = [...products]
    .sort((a, b) => (b.viewCount || 0) + (b.enquiryCount || 0) * 5 - ((a.viewCount || 0) + (a.enquiryCount || 0) * 5))
    .slice(0, 6)
    .map((p) => ({
      id: String(p._id),
      slug: p.slug,
      label: p.productName,
      views: p.viewCount || 0,
      enquiries: p.enquiryCount || 0,
      count: (p.viewCount || 0) + (p.enquiryCount || 0),
    }));

  const recentActivity = [
    ...enquiries.slice(0, 5).map((e) => ({
      id: `enq-${e._id}`,
      kind: 'Enquiry',
      title: `${e.buyerName} enquired about ${e.productName || 'product'} (${mapEnquiryGroup(e.status)})`,
      at: e.createdAt,
      link: '/enquiries',
    })),
    ...orders.slice(0, 5).map((o) => ({
      id: `ord-${o._id}`,
      kind: 'Order',
      title: `${o.orderNumber} · ${o.productName} (${o.status})`,
      at: o.createdAt,
      link: '/orders',
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  return {
    role: 'supplier',
    hasSupplierProfile: true,
    companyName: supplier.companyName,
    verificationStatus: supplier.verificationStatus,
    range: Object.hasOwn(RANGE_DAYS, range) ? range : '30d',
    summary: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.approvedForPublication).length,
      totalEnquiries: enquiries.length,
      pendingEnquiries: enquiryCounts.pending,
      respondedEnquiries: enquiryCounts.responded,
      totalOrders: orders.length,
      activeOrders,
    },
    charts: {
      enquiryBreakdown: [
        { label: 'Pending', count: enquiryCounts.pending },
        { label: 'Responded', count: enquiryCounts.responded },
        { label: 'Accepted', count: enquiryCounts.accepted },
        { label: 'Closed', count: enquiryCounts.closed },
      ],
      orderBreakdown: Object.entries(orderStatusCounts).map(
        ([label, count]) => ({ label, count })
      ),
      topProducts,
    },
    recentActivity,
  };
}

export async function getAdminAnalytics(range = '30d') {
  const dateFilter = getDateFilter(range);

  const [
    totalUsers,
    totalBuyers,
    totalSuppliers,
    totalProducts,
    publishedProducts,
    verifiedSuppliers,
    pendingVerifications,
    enquiries,
    orders,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'buyer' }),
    User.countDocuments({ role: 'supplier' }),
    Product.countDocuments(),
    Product.countDocuments({ approvedForPublication: true }),
    Supplier.countDocuments({ verificationStatus: 'verified' }),
    Supplier.countDocuments({ verificationStatus: { $in: ['pending', 'under_review'] } }),
    Enquiry.find(dateFilter)
      .select('productName buyerName supplierName status createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Order.find(dateFilter)
      .select('orderNumber productName status createdAt')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const enquiryCounts = { pending: 0, responded: 0, accepted: 0, closed: 0 };
  for (const e of enquiries) {
    enquiryCounts[mapEnquiryGroup(e.status)] += 1;
  }

  const orderStatusCounts = {};
  for (const o of orders) {
    orderStatusCounts[o.status] = (orderStatusCounts[o.status] || 0) + 1;
  }

  const recentActivity = [
    ...enquiries.slice(0, 5).map((e) => ({
      id: `enq-${e._id}`,
      kind: 'Enquiry',
      title: `${e.buyerName} -> ${e.supplierName || 'NEON'} (${e.productName || 'General'})`,
      at: e.createdAt,
    })),
    ...orders.slice(0, 5).map((o) => ({
      id: `ord-${o._id}`,
      kind: 'Order',
      title: `${o.orderNumber} · ${o.productName} (${o.status})`,
      at: o.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 10);

  return {
    role: 'admin',
    range: Object.hasOwn(RANGE_DAYS, range) ? range : '30d',
    summary: {
      totalUsers,
      totalBuyers,
      totalSuppliers,
      totalProducts,
      publishedProducts,
      verifiedSuppliers,
      pendingVerifications,
      totalEnquiries: enquiries.length,
      totalOrders: orders.length,
    },
    charts: {
      enquiryBreakdown: [
        { label: 'Pending', count: enquiryCounts.pending },
        { label: 'Responded', count: enquiryCounts.responded },
        { label: 'Accepted', count: enquiryCounts.accepted },
        { label: 'Closed', count: enquiryCounts.closed },
      ],
      orderBreakdown: Object.entries(orderStatusCounts).map(
        ([label, count]) => ({ label, count })
      ),
    },
    recentActivity,
  };
}
