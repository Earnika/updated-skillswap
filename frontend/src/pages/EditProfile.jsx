import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import AvatarUpload from '../components/AvatarUpload';
import ProfileSkillCard from '../components/ProfileSkillCard';
import AvailabilityPicker from '../components/AvailabilityPicker';
import { 
  User, MapPin, Save, X, Plus, CheckCircle, AlertCircle,
  Loader, ArrowLeft, TrendingUp
} from 'lucide-react';

const TABS = [
  { id: 'basic', label: 'Basic Info', icon: User },
  { id: 'skills-offered', label: 'Skills Offered', icon: TrendingUp },
  { id: 'skills-wanted', label: 'Skills Wanted', icon: Plus },
  { id: 'availability', label: 'Availability', icon: MapPin },
];

const CATEGORIES = [
  'Programming', 'Design', 'Language', 'Music', 'Business', 
  'Fitness', 'Cooking', 'Writing', 'Photography', 'Other'
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const EditProfile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Basic Info State
  const [basicInfo, setBasicInfo] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    avatar: user?.avatar || '',
  });

  // Skills Offered State
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [showAddSkillForm, setShowAddSkillForm] = useState(false);
  const [newSkill, setNewSkill] = useState({
    title: '',
    description: '',
    category: 'Programming',
    level: 'Intermediate',
    yearsOfExperience: 0,
  });
  const [editingSkill, setEditingSkill] = useState(null);

  // Skills Wanted State
  const [skillsWanted, setSkillsWanted] = useState(user?.skillsWanted || []);
  const [newSkillWanted, setNewSkillWanted] = useState('');

  // Availability State
  const [availability, setAvailability] = useState(user?.availability || {});

  useEffect(() => {
    loadProfileData();
    calculateCompletion();
  }, []);

  const loadProfileData = async () => {
    try {
      const skillsData = await profileService.getSkillsOffered(user._id);
      setSkillsOffered(skillsData.data || []);
    } catch (err) {
      console.error('Failed to load skills:', err);
    }
  };

  const calculateCompletion = () => {
    let completed = 0;
    const total = 7;

    if (basicInfo.name) completed++;
    if (basicInfo.bio && basicInfo.bio.length > 20) completed++;
    if (basicInfo.location) completed++;
    if (basicInfo.avatar) completed++;
    if (skillsOffered.length > 0) completed++;
    if (skillsWanted.length > 0) completed++;
    if (Object.keys(availability).some(day => availability[day]?.length > 0)) completed++;

    setProfileCompletion(Math.round((completed / total) * 100));
  };

  useEffect(() => {
    calculateCompletion();
  }, [basicInfo, skillsOffered, skillsWanted, availability]);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 5000);
  };

  // Basic Info Handlers
  const handleBasicInfoChange = (e) => {
    setBasicInfo({ ...basicInfo, [e.target.name]: e.target.value });
  };

  const handleAvatarUpload = async (file) => {
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await profileService.uploadAvatar(formData);
      setBasicInfo({ ...basicInfo, avatar: response.data.avatar });
      updateUser({ ...user, avatar: response.data.avatar });
      showNotification('success', 'Avatar uploaded successfully!');
    } catch (err) {
      showNotification('error', 'Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const saveBasicInfo = async () => {
    setLoading(true);
    try {
      const response = await profileService.updateProfile(basicInfo);
      updateUser(response.data);
      showNotification('success', 'Basic info updated successfully!');
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Skills Offered Handlers
  const handleAddSkill = async () => {
    if (!newSkill.title.trim()) {
      showNotification('error', 'Please enter a skill title');
      return;
    }

    setLoading(true);
    try {
      const response = await profileService.addSkillOffered(newSkill);
      setSkillsOffered([...skillsOffered, response.data]);
      setNewSkill({
        title: '',
        description: '',
        category: 'Programming',
        level: 'Intermediate',
        yearsOfExperience: 0,
      });
      setShowAddSkillForm(false);
      showNotification('success', 'Skill added successfully!');
    } catch (err) {
      showNotification('error', 'Failed to add skill');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSkill = (skill) => {
    setEditingSkill(skill);
    setNewSkill({
      title: skill.title,
      description: skill.description,
      category: skill.category,
      level: skill.level,
      yearsOfExperience: skill.yearsOfExperience || 0,
    });
    setShowAddSkillForm(true);
  };

  const handleUpdateSkill = async () => {
    if (!editingSkill) return;

    setLoading(true);
    try {
      const response = await profileService.updateSkillOffered(editingSkill._id, newSkill);
      setSkillsOffered(skillsOffered.map(s => s._id === editingSkill._id ? response.data : s));
      setEditingSkill(null);
      setNewSkill({
        title: '',
        description: '',
        category: 'Programming',
        level: 'Intermediate',
        yearsOfExperience: 0,
      });
      setShowAddSkillForm(false);
      showNotification('success', 'Skill updated successfully!');
    } catch (err) {
      showNotification('error', 'Failed to update skill');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSkill = async (skill) => {
    if (!confirm('Are you sure you want to delete this skill?')) return;

    setLoading(true);
    try {
      await profileService.deleteSkillOffered(skill._id);
      setSkillsOffered(skillsOffered.filter(s => s._id !== skill._id));
      showNotification('success', 'Skill deleted successfully!');
    } catch (err) {
      showNotification('error', 'Failed to delete skill');
    } finally {
      setLoading(false);
    }
  };

  // Skills Wanted Handlers
  const handleAddSkillWanted = () => {
    if (!newSkillWanted.trim()) return;
    
    const updatedSkills = [...skillsWanted, newSkillWanted.trim()];
    setSkillsWanted(updatedSkills);
    setNewSkillWanted('');
  };

  const handleDeleteSkillWanted = (index) => {
    setSkillsWanted(skillsWanted.filter((_, i) => i !== index));
  };

  const saveSkillsWanted = async () => {
    setLoading(true);
    try {
      const response = await profileService.updateProfile({ skillsWanted });
      updateUser(response.data);
      showNotification('success', 'Learning interests updated successfully!');
    } catch (err) {
      showNotification('error', 'Failed to update learning interests');
    } finally {
      setLoading(false);
    }
  };

  // Availability Handlers
  const saveAvailability = async () => {
    setLoading(true);
    try {
      const response = await profileService.updateAvailability(availability);
      updateUser({ ...user, availability });
      showNotification('success', 'Availability updated successfully!');
    } catch (err) {
      showNotification('error', 'Failed to update availability');
    } finally {
      setLoading(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'basic':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <AvatarUpload
                currentAvatar={basicInfo.avatar}
                onUpload={handleAvatarUpload}
                loading={uploadingAvatar}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={basicInfo.name}
                onChange={handleBasicInfoChange}
                className="input-field"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={basicInfo.location}
                onChange={handleBasicInfoChange}
                className="input-field"
                placeholder="City, Country"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                name="bio"
                rows="6"
                value={basicInfo.bio}
                onChange={handleBasicInfoChange}
                className="input-field"
                placeholder="Tell others about yourself, your interests, and what you're passionate about..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {basicInfo.bio.length} characters (recommended: 100+)
              </p>
            </div>

            <button
              onClick={saveBasicInfo}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              Save Basic Info
            </button>
          </div>
        );

      case 'skills-offered':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">
                Add the skills you can teach to others
              </p>
              <button
                onClick={() => {
                  setShowAddSkillForm(!showAddSkillForm);
                  setEditingSkill(null);
                  setNewSkill({
                    title: '',
                    description: '',
                    category: 'Programming',
                    level: 'Intermediate',
                    yearsOfExperience: 0,
                  });
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </div>

            {showAddSkillForm && (
              <div className="bg-indigo-50 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">
                  {editingSkill ? 'Edit Skill' : 'Add New Skill'}
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Skill Title *
                  </label>
                  <input
                    type="text"
                    value={newSkill.title}
                    onChange={(e) => setNewSkill({ ...newSkill, title: e.target.value })}
                    className="input-field"
                    placeholder="e.g., React Development"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={newSkill.category}
                      onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                      className="input-field"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Experience Level
                    </label>
                    <select
                      value={newSkill.level}
                      onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                      className="input-field"
                    >
                      {LEVELS.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newSkill.yearsOfExperience}
                    onChange={(e) => setNewSkill({ ...newSkill, yearsOfExperience: parseInt(e.target.value) || 0 })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows="3"
                    value={newSkill.description}
                    onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                    className="input-field"
                    placeholder="Describe what you can teach..."
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={editingSkill ? handleUpdateSkill : handleAddSkill}
                    disabled={loading}
                    className="flex-1 btn-primary"
                  >
                    {loading ? 'Saving...' : editingSkill ? 'Update Skill' : 'Add Skill'}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddSkillForm(false);
                      setEditingSkill(null);
                    }}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {skillsOffered.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {skillsOffered.map((skill) => (
                  <ProfileSkillCard
                    key={skill._id}
                    skill={skill}
                    type="offered"
                    showActions={true}
                    onEdit={handleEditSkill}
                    onDelete={handleDeleteSkill}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No skills added yet. Add your first skill!</p>
              </div>
            )}
          </div>
        );

      case 'skills-wanted':
        return (
          <div className="space-y-6">
            <p className="text-gray-600">
              List the skills you want to learn from others
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillWanted}
                onChange={(e) => setNewSkillWanted(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSkillWanted()}
                className="input-field flex-1"
                placeholder="e.g., Spanish, Photography, Cooking..."
              />
              <button
                onClick={handleAddSkillWanted}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {skillsWanted.length > 0 ? (
              <div className="space-y-2">
                {skillsWanted.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-4"
                  >
                    <span className="font-medium text-gray-900">{skill}</span>
                    <button
                      onClick={() => handleDeleteSkillWanted(index)}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No learning interests added yet.</p>
              </div>
            )}

            <button
              onClick={saveSkillsWanted}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              Save Learning Interests
            </button>
          </div>
        );

      case 'availability':
        return (
          <div className="space-y-6">
            <p className="text-gray-600">
              Set your weekly availability for teaching sessions
            </p>

            <AvailabilityPicker
              availability={availability}
              onChange={setAvailability}
              readOnly={false}
            />

            <button
              onClick={saveAvailability}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              Save Availability
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/profile')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
                <p className="text-gray-600">Update your profile information</p>
              </div>
            </div>

            {/* Profile Completion */}
            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">Profile Completion</div>
              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <span className="font-bold text-indigo-600">{profileCompletion}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification.message && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
              notification.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Tabs Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-4 space-y-2">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
