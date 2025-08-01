const supabase = require('../supabaseClient');

// Assign a teacher to a center
const assignTeacher = async (req, res) => {
    const { userId, centerId } = req.body;
    const currentUserRole = req.user.role;

    try {
        // Check if the current user is an academic coordinator
        if (currentUserRole !== 'academic') {
            return res.status(403).json({ error: 'You are not authorized to assign a teacher' });
        }

        // Validate the user (teacher)
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !userData) {
            console.error('Error fetching user:', userError?.message);
            return res.status(404).json({ error: 'User not found' });
        }

        // Ensure the user has the 'teacher' role
        if (userData.role !== 'teacher') {
            return res.status(400).json({ error: 'User does not have the teacher role' });
        }

        // Validate the center
        const { data: centerData, error: centerError } = await supabase
            .from('centers')
            .select('*')
            .eq('center_id', centerId)
            .single();

        if (centerError || !centerData) {
            console.error('Error fetching center:', centerError?.message);
            return res.status(404).json({ error: 'Center not found' });
        }

        // Check if the teacher is already assigned to this center
        const { data: existingAssignment } = await supabase
            .from('teachers')
            .select('*')
            .eq('teacher', userId)
            .eq('center', centerId)
            .single();

        if (existingAssignment) {
            return res.status(400).json({ error: 'Teacher is already assigned to this center' });
        }

        // Insert teacher assignment into 'teachers' table
        const { error: insertError } = await supabase
            .from('teachers')
            .insert([{
                teacher: userId,
                center: centerId,
            }]);

        if (insertError) {
            console.error('Error inserting teacher assignment:', insertError.message);
            return res.status(500).json({ error: 'Error assigning teacher to center' });
        }
        
        const { error: updateError } = await supabase
            .from('users')
            .update({ status: true }) // Ensure the column name 'status' is correct
            .eq('id', userId);

        if (updateError) {
            console.error('Error updating user status:', updateError.message);
            return res.status(500).json({ error: 'Error updating user status' });
        }

        res.status(201).json({ message: 'Teacher assigned successfully' });
    } catch (error) {
        console.error('Error in assignTeacher:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = {
    assignTeacher,
};
