const Lead = require('../models/Lead');

// Create a new lead
exports.createLead = async (req, res) => {
  try {
    const { name, email, phone, company, status, notes } = req.body;
    
    // Simple validation
    if (!name || !email || !phone || !company) {
      return res.status(400).json({ message: 'Name, email, phone, and company are required.' });
    }

    const newLead = new Lead({
      name,
      email,
      phone,
      company,
      status: status || 'New',
      notes: notes || '',
    });

    const savedLead = await newLead.save();
    res.status(201).json(savedLead);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Error creating lead:', error);
    res.status(500).json({ message: 'Server error. Failed to create lead.' });
  }
};

// Get all leads with pagination, filtering, searching, and sorting
exports.getLeads = async (req, res) => {
  try {
    const { search, status, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const query = {};

    // 1. Search filter (matches name, email, or company case-insensitively)
    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { company: searchRegex }
      ];
    }

    // 2. Status filter
    if (status && status !== 'All') {
      query.status = status;
    }

    // 3. Pagination calculation
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    // 4. Sorting
    const sortObj = {};
    const validSortFields = ['name', 'email', 'company', 'status', 'createdAt'];
    const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    sortObj[actualSortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const leads = await Lead.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const totalLeads = await Lead.countDocuments(query);
    const totalPages = Math.ceil(totalLeads / limitNum);

    res.status(200).json({
      leads,
      totalLeads,
      totalPages,
      currentPage: pageNum,
      limit: limitNum
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ message: 'Server error. Failed to retrieve leads.' });
  }
};

// Get a single lead by ID
exports.getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }
    res.status(200).json(lead);
  } catch (error) {
    console.error('Error fetching lead by ID:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid lead ID format.' });
    }
    res.status(500).json({ message: 'Server error. Failed to retrieve lead.' });
  }
};

// Update a lead
exports.updateLead = async (req, res) => {
  try {
    const { name, email, phone, company, status, notes } = req.body;
    
    // Simple validation
    if (!name || !email || !phone || !company) {
      return res.status(400).json({ message: 'Name, email, phone, and company are required.' });
    }

    const updatedLead = await Lead.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, company, status, notes },
      { new: true, runValidators: true }
    );

    if (!updatedLead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    res.status(200).json(updatedLead);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Error updating lead:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid lead ID format.' });
    }
    res.status(500).json({ message: 'Server error. Failed to update lead.' });
  }
};

// Delete a lead
exports.deleteLead = async (req, res) => {
  try {
    const deletedLead = await Lead.findByIdAndDelete(req.params.id);
    if (!deletedLead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }
    res.status(200).json({ message: 'Lead successfully deleted.' });
  } catch (error) {
    console.error('Error deleting lead:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid lead ID format.' });
    }
    res.status(500).json({ message: 'Server error. Failed to delete lead.' });
  }
};

// Get lead statistics/dashboard metrics
exports.getLeadStats = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();

    // Aggregate counts by status
    const statusCountsAggregate = await Lead.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format status counts (ensure all statuses exist in response)
    const statuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
    const statusCounts = {};
    statuses.forEach(status => {
      statusCounts[status] = 0;
    });
    
    statusCountsAggregate.forEach(item => {
      if (statusCounts.hasOwnProperty(item._id)) {
        statusCounts[item._id] = item.count;
      }
    });

    // Conversion rate: (Converted / Total) * 100
    const convertedCount = statusCounts['Converted'] || 0;
    const conversionRate = totalLeads > 0 ? parseFloat(((convertedCount / totalLeads) * 100).toFixed(1)) : 0;

    // Monthly sign-up trend (last 6 months)
    const monthlyTrend = await Lead.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          leadsCount: { $sum: 1 },
          convertedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 6 }
    ]);

    // Format monthly trend to be friendly for charts
    const formattedTrend = monthlyTrend.map(item => {
      const [year, month] = item._id.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthName = monthNames[parseInt(month, 10) - 1] || month;
      return {
        month: `${monthName} ${year}`,
        leads: item.leadsCount,
        converted: item.convertedCount
      };
    });

    // Recent leads (last 5)
    const recentLeads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name company status email createdAt');

    res.status(200).json({
      totalLeads,
      statusCounts,
      conversionRate,
      monthlyTrend: formattedTrend,
      recentLeads
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: 'Server error. Failed to retrieve statistics.' });
  }
};
