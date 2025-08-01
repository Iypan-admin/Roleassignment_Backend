
const supabase = require('../supabaseClient');


const assignFinancialPartner = async (req, res) => {
    const { userId, managerId } = req.body;

    try {
        // Fetch the user details
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !user) {
            console.error('Error fetching user:', userError?.message);
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if the user's role is 'financial partner'
        if (user.role !== 'financial') {
            return res.status(400).json({ error: 'User does not have the financial partner role' });
        }

        // Validate manager existence in the manager table
        const { data: manager, error: managerError } = await supabase
            .from('manager')
            .select('manager_id') // Use the correct column name
            .eq('manager_id', managerId) // Match the provided managerId
            .single();

        if (managerError || !manager) {
            console.error('Error fetching manager:', managerError?.message);
            return res.status(404).json({ error: 'Manager not found' });
        }

        // Check for duplicate role assignment
        const { data: existingEntry, error: duplicateCheckError } = await supabase
            .from('financial_partner')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (existingEntry) {
            return res.status(400).json({ error: 'User is already assigned as a financial partner' });
        }

        // Insert into financial_partner table
        const { error: insertError } = await supabase
            .from('financial_partner')
            .insert([{ user_id: userId, manager: managerId }]);

        if (insertError) {
            console.error('Error inserting financial partner:', insertError.message);
            return res.status(500).json({ error: 'Error assigning financial partner' });
        }

        const { error: updateError } = await supabase
            .from('users')
            .update({ status: true }) // Ensure the column name 'status' is correct
            .eq('id', userId);

        if (updateError) {
            console.error('Error updating user status:', updateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }


        res.status(201).json({ message: 'Financial partner assigned successfully' });
    } catch (error) {
        console.error('Error in assignFinancialPartner:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

const assignManager = async (req, res) => {
    const { userId } = req.body;

    try {
        // Fetch the user details
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !user) {
            console.error('Error fetching user:', userError?.message);
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if the user's role is 'manager'
        if (user.role !== 'manager') {
            return res.status(400).json({ error: 'User does not have the manager role' });
        }

        // Check for duplicate role assignment
        const { data: existingEntry, error: duplicateCheckError } = await supabase
            .from('manager')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (existingEntry) {
            return res.status(400).json({ error: 'User is already assigned as a manager' });
        }

        // Insert into manager table
        const { error: insertError } = await supabase
            .from('manager')
            .insert([{ user_id: userId }]); // Only insert the user_id


        if (insertError) {
            console.error('Error inserting manager:', insertError.message);
            return res.status(500).json({ error: 'Error assigning manager' });
        }

        const { error: updateError } = await supabase
            .from('users')
            .update({ status: true }) // Ensure the column name 'status' is correct
            .eq('id', userId);

        if (updateError) {
            console.error('Error updating user status:', updateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }

        res.status(201).json({ message: 'Manager assigned successfully' });
    } catch (error) {
        console.error('Error in assignManager:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};


const assignAcademicCoordinator = async (req, res) => {
    const { userId, managerId } = req.body;

    try {
        // Fetch the user details
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !user) {
            console.error('Error fetching user:', userError?.message);
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if the user's role is 'academic'
        if (user.role !== 'academic') {
            return res.status(400).json({ error: 'User does not have the academic role' });
        }

        // Validate manager existence in the manager table
        const { data: manager, error: managerError } = await supabase
            .from('manager')
            .select('manager_id') // Use the correct column name
            .eq('manager_id', managerId) // Match the provided managerId
            .single();

        if (managerError || !manager) {
            console.error('Error fetching manager:', managerError?.message);
            return res.status(404).json({ error: 'Manager not found' });
        }

        // Insert into academic_coordinator table
        const { error: insertError } = await supabase
            .from('academic_coordinator')
            .insert([{ user_id: userId, manager: managerId }]);

        if (insertError) {
            console.error('Error inserting academic coordinator:', insertError.message);
            return res.status(500).json({ error: 'Error assigning academic coordinator' });
        }

        const { error: updateError } = await supabase
            .from('users')
            .update({ status: true }) // Ensure the column name 'status' is correct
            .eq('id', userId);

        if (updateError) {
            console.error('Error updating user status:', updateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }


        res.status(201).json({ message: 'Academic coordinator assigned successfully' });
    } catch (error) {
        console.error('Error in assignAcademicCoordinator:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = { assignManager, assignFinancialPartner, assignAcademicCoordinator };