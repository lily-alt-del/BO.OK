// Em src/pages/EditarPerfil.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Header from '../../components/Head'; // Reutilize seu header
import Footer from '../../components/Footer'; 

export default function EditarPerfil() {
    const { darkMode } = useTheme();
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        bio: '',
        apfs: ''
    });
    const [avatarFile, setAvatarFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [hasChanges, setHasChanges] = useState(false);

    // Preenche o formulário com os dados atuais do usuário quando a página carrega
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                bio: user.bio || '',
                apfs: user.apfs || ''
            });
        }
    }, [user]);

    // Monitora mudanças no formulário
    useEffect(() => {
        if (user) {
            const originalData = {
                name: user.name || '',
                bio: user.bio || '',
                apfs: user.apfs || ''
            };
            
            const hasFormChanges = 
                formData.name !== originalData.name ||
                formData.bio !== originalData.bio ||
                formData.apfs !== originalData.apfs ||
                avatarFile !== null ||
                coverFile !== null;
            
            setHasChanges(hasFormChanges);
        }
    }, [formData, avatarFile, coverFile, user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const token = localStorage.getItem('token');
            if (!token) throw new Error("Sessão expirada. Faça o login novamente.");

            // 1. Envia as atualizações de texto
            const textResponse = await fetch('http://localhost:4000/api/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (!textResponse.ok) throw new Error("Falha ao atualizar os dados.");

            // 2. Envia a imagem de avatar, se houver
            if (avatarFile) {
                const avatarData = new FormData();
                avatarData.append('avatar', avatarFile);
                const avatarResponse = await fetch('http://localhost:4000/api/profile/avatar', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: avatarData
                });
                if (!avatarResponse.ok) throw new Error("Falha ao enviar a foto de perfil.");
            }

            // 3. Envia a imagem de capa, se houver
            if (coverFile) {
                const coverData = new FormData();
                coverData.append('cover', coverFile);
                const coverResponse = await fetch('http://localhost:4000/api/profile/cover', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: coverData
                });
                if (!coverResponse.ok) throw new Error("Falha ao enviar a imagem de capa.");
            }

            // 4. Sucesso!
            setSuccess("Perfil atualizado com sucesso!");
            await refreshUser();
            
            // Volta para a página de perfil após 2 segundos
            setTimeout(() => navigate('/perfil'), 2000);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        if (hasChanges) {
            if (window.confirm('Você tem alterações não salvas. Tem certeza que deseja cancelar?')) {
                navigate('/perfil');
            }
        } else {
            navigate('/perfil');
        }
    };

    const handleFileChange = (setter) => (e) => {
        if (e.target.files[0]) {
            setter(e.target.files[0]);
        }
    };

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <Header />
            <main className={`container mx-auto mt-10 px-4 pt-10 ${darkMode ? 'border-t border-emerald-500' : ''}`}>
                <div className={`max-w-2xl mx-auto p-8 rounded-lg shadow-md ${darkMode ? 'bg-gray-700 border-2 border-emerald-500' : 'bg-white'}`}>
                    {/* TÍTULO APENAS - SEM BOTÃO AQUI */}
                    <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Editar Perfil</h1>
                    
                    {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
                    {success && <p className="text-green-500 bg-green-100 p-3 rounded-md mb-4">{success}</p>}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="name" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nome de Usuário</label>
                            <input 
                                type="text" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleChange} 
                                className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`} 
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="bio" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Bio</label>
                            <textarea 
                                name="bio" 
                                value={formData.bio} 
                                onChange={handleChange} 
                                rows="4" 
                                className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
                                placeholder="Conte um pouco sobre você..."
                            ></textarea>
                        </div>
                        
                        <div>
                            <label htmlFor="apfs" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>APFs (Artigo, Pronome, Flexão)</label>
                            <input 
                                type="text" 
                                name="apfs" 
                                value={formData.apfs} 
                                onChange={handleChange} 
                                placeholder="Ex: ela/dela" 
                                className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`} 
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="avatar" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Foto de Perfil</label>
                            <input 
                                type="file" 
                                name="avatar" 
                                accept="image/*" 
                                onChange={handleFileChange(setAvatarFile)}
                                className={`w-full text-sm rounded-lg border cursor-pointer ${darkMode 
                                    ? 'text-gray-400 bg-gray-700 border-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-500 file:text-white hover:file:bg-emerald-600' 
                                    : 'text-gray-900 bg-gray-50 border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-500 file:text-white hover:file:bg-emerald-600'}`}
                            />
                            {avatarFile && (
                                <p className="text-sm mt-1 text-emerald-500">
                                    Nova imagem selecionada: {avatarFile.name}
                                </p>
                            )}
                        </div>
                        
                        <div>
                            <label htmlFor="cover" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Imagem de Capa</label>
                            <input 
                                type="file" 
                                name="cover" 
                                accept="image/*" 
                                onChange={handleFileChange(setCoverFile)}
                                className={`w-full text-sm rounded-lg border cursor-pointer ${darkMode 
                                    ? 'text-gray-400 bg-gray-700 border-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-500 file:text-white hover:file:bg-emerald-600' 
                                    : 'text-gray-900 bg-gray-50 border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-500 file:text-white hover:file:bg-emerald-600'}`}
                            />
                            {coverFile && (
                                <p className="text-sm mt-1 text-emerald-500">
                                    Nova capa selecionada: {coverFile.name}
                                </p>
                            )}
                        </div>
                        
                        {/* BOTÕES APENAS AQUI - CANCELAR E SALVAR */}
                        <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-600">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className={`px-6 py-2 rounded-md font-medium ${darkMode 
                                    ? 'text-gray-300 border border-gray-600 hover:bg-gray-600 hover:text-white' 
                                    : 'text-gray-600 border border-gray-300 hover:bg-gray-100 hover:text-gray-800'}`}
                            >
                                Cancelar
                            </button>
                            
                            <div className="flex items-center gap-3">
                                {hasChanges && (
                                    <span className={`text-sm ${darkMode ? 'text-yellow-300' : 'text-yellow-600'}`}>
                                        ⚠️ Alterações não salvas
                                    </span>
                                )}
                                
                                <button 
                                    type="submit" 
                                    disabled={loading || (!hasChanges && !avatarFile && !coverFile)}
                                    className={`px-6 py-2 rounded-md font-bold ${darkMode 
                                        ? 'bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed' 
                                        : 'bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Salvando...
                                        </span>
                                    ) : (
                                        'Salvar Alterações'
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
            <Footer />
        </div>
    );
}