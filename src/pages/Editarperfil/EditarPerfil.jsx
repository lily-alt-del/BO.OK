// Em src/pages/EditarPerfil.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Header from '../../components/Head'; // Reutilize seu header
import Footer from '../../components/Footer'; 

export default function EditarPerfil() {
    const { darkMode } = useTheme();
    const { user, refreshUser } = useAuth(); // Pega o usuário atual e a nova função para atualizar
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
                body: JSON.stringify(formData )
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
                } );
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
                } );
                if (!coverResponse.ok) throw new Error("Falha ao enviar a imagem de capa.");
            }

            // 4. Sucesso!
            setSuccess("Perfil atualizado com sucesso!");
            await refreshUser(); // Atualiza os dados do usuário em toda a aplicação!
            
            // Volta para a página de perfil após 2 segundos
            setTimeout(() => navigate('/perfil'), 2000);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <Header />
            <main className={`container mx-auto mt-10 px-4 pt-10 ${darkMode ? 'border-t border-emerald-500' : ''}`}>
                <div className={`max-w-2xl mx-auto p-8 rounded-lg shadow-md ${darkMode ? 'bg-gray-700 border-2 border-emerald-500' : 'bg-white'}`}>
                    <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Editar Perfil</h1>
                    {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
                    {success && <p className="text-green-500 bg-green-100 p-3 rounded-md mb-4">{success}</p>}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="name" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nome de Usuário</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`} />
                        </div>
                        <div>
                            <label htmlFor="bio" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Bio</label>
                            <textarea name="bio" value={formData.bio} onChange={handleChange} rows="4" className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}></textarea>
                        </div>
                        <div>
                            <label htmlFor="apfs" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>APFs (Artigo, Pronome, Flexão)</label>
                            <input type="text" name="apfs" value={formData.apfs} onChange={handleChange} placeholder="Ex: ela/dela" className={`w-full px-3 py-2 border rounded-md ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`} />
                        </div>
                        <div>
                            <label htmlFor="avatar" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Foto de Perfil</label>
                            <input type="file" name="avatar" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} className={`w-full text-sm rounded-lg border cursor-pointer ${darkMode ? 'text-gray-400 bg-gray-700 border-gray-600' : 'text-gray-900 bg-gray-50 border-gray-300'}`} />
                        </div>
                        <div>
                            <label htmlFor="cover" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Imagem de Capa</label>
                            <input type="file" name="cover" accept="image/*" onChange={(e) => setCoverFile(e.target.files[0])} className={`w-full text-sm rounded-lg border cursor-pointer ${darkMode ? 'text-gray-400 bg-gray-700 border-gray-600' : 'text-gray-900 bg-gray-50 border-gray-300'}`} />
                        </div>
                        <div className="text-right pt-4">
                            <button type="submit" disabled={loading} className={`font-bold py-2 px-6 rounded-md  ${darkMode ? 'text-emerald-500 border border-emerald-500 hover:border-emerald-300 hover:text-emerald-300' : 'bg-emerald-500 text-white hover:bg-emerald-700 disabled:bg-emerald-500'}`}>
                                {loading ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
            <Footer />
        </div>
    );
}
