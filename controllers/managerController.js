const supabase = require('../supabaseClient');

// Create a new state
const createState = async (req, res) => {
    const { stateName } = req.body;
    const currentUserRole = req.user.role;

    try {
        // Allow both manager and admin roles
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to create a state' });
        }

        const { data: existingState } = await supabase
            .from('states')
            .select('*')
            .eq('state_name', stateName)
            .single();

        if (existingState) {
            return res.status(400).json({ error: 'State already exists' });
        }

        const { data: stateData, error: insertError } = await supabase
            .from('states')
            .insert([{ state_name: stateName }]);

        if (insertError) {
            console.error('Insert error details:', insertError);
            return res.status(500).json({ error: 'Error creating state' });
        }

        res.status(201).json({ message: 'State created successfully', data: stateData });
    } catch (error) {
        console.error('Error in createState:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Create a new center
const createCenter = async (req, res) => {
    const { centerName, stateId } = req.body;
    const currentUserRole = req.user.role;

    try {
        // Allow both manager and admin roles
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to create a center' });
        }

        const { data: stateData, error: stateError } = await supabase
            .from('states')
            .select('*')
            .eq('state_id', stateId)
            .single();

        if (stateError || !stateData) {
            return res.status(404).json({ error: 'State not found' });
        }

        const { data: centerData, error: insertError } = await supabase
            .from('centers')
            .insert([{
                center_name: centerName,
                state: stateId
            }]);

        if (insertError) {
            console.error('Error creating center:', insertError.message);
            return res.status(500).json({ error: 'Error creating center' });
        }

        res.status(201).json({ message: 'Center created successfully', data: centerData });
    } catch (error) {
        console.error('Error in createCenter:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Assign a state admin
const assignStateAdmin = async (req, res) => {
    const { stateId, userId, academicCoordinatorId } = req.body;
    const currentUserRole = req.user.role;

    try {
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to assign a state admin' });
        }

        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !userData) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (userData.role !== 'state') {
            return res.status(400).json({ error: 'User does not have the state role' });
        }

        const { data: existingStateAdmin } = await supabase
            .from('states')
            .select('*')
            .eq('state_admin', userId)
            .single();

        if (existingStateAdmin) {
            return res.status(400).json({ error: 'User is already assigned as a state admin' });
        }

        // Update state admin and academic coordinator
        const { error: updateError } = await supabase
            .from('states')
            .update({ 
                state_admin: userId,
                academic_coordinator: academicCoordinatorId 
            })
            .eq('state_id', stateId);

        if (updateError) {
            console.error('Update error details:', updateError);
            return res.status(500).json({ error: 'Error assigning state admin' });
        }

        // Update user status to true
        const { error: statusUpdateError } = await supabase
            .from('users')
            .update({ status: true })
            .eq('id', userId);

        if (statusUpdateError) {
            console.error('Error updating user status:', statusUpdateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }

        res.status(200).json({ message: 'State admin assigned successfully' });
    } catch (error) {
        console.error('Error in assignStateAdmin:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Assign a center admin
const assignCenterAdmin = async (req, res) => {
    const { centerId, userId } = req.body;
    const currentUserRole = req.user.role;

    try {
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to assign a center admin' });
        }

        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !userData) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (userData.role !== 'center') {
            return res.status(400).json({ error: 'User does not have the correct role for center admin' });
        }

        const { error: updateError } = await supabase
            .from('centers')
            .update({ center_admin: userId })
            .eq('center_id', centerId);

        if (updateError) {
            console.error('Error updating center admin:', updateError.message);
            return res.status(500).json({ error: 'Error assigning center admin' });
        }

        // Add status update for the user
        const { error: statusUpdateError } = await supabase
            .from('users')
            .update({ status: true })
            .eq('id', userId);

        if (statusUpdateError) {
            console.error('Error updating user status:', statusUpdateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }

        res.status(200).json({ message: 'Center admin assigned successfully' });
    } catch (error) {
        console.error('Error in assignCenterAdmin:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Edit state name
const editStateName = async (req, res) => {
    const { stateId, newStateName } = req.body;
    const currentUserRole = req.user.role;

    try {
        // Allow only manager and admin roles
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to edit state names' });
        }

        const { data: existingState, error: stateError } = await supabase
            .from('states')
            .select('*')
            .eq('state_id', stateId)
            .single();

        if (stateError || !existingState) {
            return res.status(404).json({ error: 'State not found' });
        }

        const { error: updateError } = await supabase
            .from('states')
            .update({ state_name: newStateName })
            .eq('state_id', stateId);

        if (updateError) {
            console.error('Error updating state name:', updateError.message);
            return res.status(500).json({ error: 'Error updating state name' });
        }

        res.status(200).json({ message: 'State name updated successfully' });
    } catch (error) {
        console.error('Error in editStateName:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Edit center name
const editCenterName = async (req, res) => {
    const { centerId, newCenterName } = req.body;
    const currentUserRole = req.user.role;

    try {
        // Allow only manager and admin roles
        if (currentUserRole !== 'manager' && currentUserRole !== 'admin') {
            return res.status(403).json({ error: 'You are not authorized to edit center names' });
        }

        const { data: existingCenter, error: centerError } = await supabase
            .from('centers')
            .select('*')
            .eq('center_id', centerId)
            .single();

        if (centerError || !existingCenter) {
            return res.status(404).json({ error: 'Center not found' });
        }

        const { error: updateError } = await supabase
            .from('centers')
            .update({ center_name: newCenterName })
            .eq('center_id', centerId);

        if (updateError) {
            console.error('Error updating center name:', updateError.message);
            return res.status(500).json({ error: 'Error updating center name' });
        }

        res.status(200).json({ message: 'Center name updated successfully' });
    } catch (error) {
        console.error('Error in editCenterName:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = { 
    createState,
    createCenter,
    assignStateAdmin,
    assignCenterAdmin,
    editStateName,
    editCenterName
};