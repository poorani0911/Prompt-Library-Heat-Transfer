
import React, { useState, useCallback, useMemo, FC } from 'react';
import { PROMPT_DATA } from './constants/prompts';
import { Topic, SubTopic } from './types';

// Helper Icon Components
const ClipboardIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || 'w-6 h-6'}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 01-2.25 2.25h-3a2.25 2.25 0 01-2.25-2.25V4.5A2.25 2.25 0 019 2.25h3a2.25 2.25 0 012.25 2.25v.75m.75 3.75V15a2.25 2.25 0 01-2.25 2.25h-3a2.25 2.25 0 01-2.25-2.25V8.25m3 7.5l3-3m0 0l-3-3m3 3H9m-4.5 3.75a2.25 2.25 0 01-2.25-2.25V6.75a2.25 2.25 0 012.25-2.25h3v1.5M15 9.75v-1.5" />
    </svg>
);

const ChevronDownIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || 'w-6 h-6'}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
);

const SearchIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || 'w-6 h-6'}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);


// Modal Component
interface RedirectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}
const RedirectModal: FC<RedirectModalProps> = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md text-center">
                <h3 className="text-xl font-bold text-cyan-400 mb-4">Prompt Copied!</h3>
                <p className="text-gray-300 mb-6">
                    The prompt has been copied to your clipboard. You will now be redirected to Gemini. Paste the prompt into the chat to begin your learning session.
                </p>
                <button
                    onClick={handleConfirm}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75"
                >
                    Proceed to Gemini
                </button>
            </div>
        </div>
    );
};

// SubTopic Component
interface SubTopicItemProps {
    subTopic: SubTopic;
    onClick: (prompt: string) => void;
}
const SubTopicItem: FC<SubTopicItemProps> = ({ subTopic, onClick }) => (
    <div
        onClick={() => onClick(subTopic.prompt)}
        className="group flex justify-between items-center bg-gray-700/50 p-4 rounded-md cursor-pointer hover:bg-gray-600/50 transition-colors duration-200"
    >
        <span className="font-medium text-gray-200">{subTopic.title}</span>
        <div className="relative">
            <ClipboardIcon className="w-5 h-5 text-gray-400" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                Copy Prompt
            </span>
        </div>
    </div>
);

// Topic Component
interface TopicCardProps {
    topic: Topic;
    isExpanded: boolean;
    onToggle: () => void;
    onSubTopicClick: (prompt: string) => void;
}
const TopicCard: FC<TopicCardProps> = ({ topic, isExpanded, onToggle, onSubTopicClick }) => (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-4">
        <div
            onClick={onToggle}
            className="group flex justify-between items-center p-5 cursor-pointer"
        >
            <h2 className="text-xl font-bold text-cyan-300">{topic.title}</h2>
            <div className="relative">
                <ChevronDownIcon className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {isExpanded ? 'Collapse' : 'Expand'}
                </span>
            </div>
        </div>
        {isExpanded && (
            <div className="px-5 pb-5 space-y-3">
                {topic.subTopics.map(subTopic => (
                    <SubTopicItem key={subTopic.id} subTopic={subTopic} onClick={onSubTopicClick} />
                ))}
            </div>
        )}
    </div>
);


const App: React.FC = () => {
    const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const handleToggleTopic = useCallback((topicId: string) => {
        setExpandedTopicId(prevId => (prevId === topicId ? null : topicId));
    }, []);

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => {
            setToastMessage(null);
        }, 2000);
    };

    const handleSubTopicClick = useCallback(async (prompt: string) => {
        if (!navigator.clipboard) {
            alert("Clipboard API not available in your browser.");
            return;
        }
        try {
            await navigator.clipboard.writeText(prompt);
            showToast("Prompt copied to clipboard!");
            setTimeout(() => setIsModalOpen(true), 500); // Give user time to see the toast
        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy prompt to clipboard.');
        }
    }, []);

    const handleConfirmRedirect = useCallback(() => {
        window.open('https://gemini.google.com/', '_blank', 'noopener,noreferrer');
    }, []);

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
    }, []);
    
    const filteredData = useMemo(() => {
        if (!searchQuery) {
            return PROMPT_DATA;
        }
        const lowercasedQuery = searchQuery.toLowerCase();
        return PROMPT_DATA
            .map(topic => {
                const topicTitleMatches = topic.title.toLowerCase().includes(lowercasedQuery);
                const matchingSubTopics = topic.subTopics.filter(subTopic =>
                    subTopic.title.toLowerCase().includes(lowercasedQuery) ||
                    subTopic.prompt.toLowerCase().includes(lowercasedQuery)
                );

                if (topicTitleMatches || matchingSubTopics.length > 0) {
                    return {
                        ...topic,
                        subTopics: topicTitleMatches ? topic.subTopics : matchingSubTopics,
                    };
                }
                return null;
            })
            .filter((topic): topic is Topic => topic !== null);
    }, [searchQuery]);


    return (
        <>
            <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 md:p-8">
                <div className="max-w-3xl mx-auto">
                    <header className="text-center mb-8">
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
                            Prompt Library
                        </h1>
                        <p className="text-lg text-gray-400 mt-2">For Heat Transfer Course</p>
                        <p className="text-sm text-gray-500 mt-4 max-w-xl mx-auto">
                            Click a topic to expand it. Select a sub-topic to copy its Socratic prompt, then proceed to Gemini and paste it in the chat to begin your interactive learning session.
                        </p>
                    </header>

                    <div className="relative mb-8">
                        <input
                            type="text"
                            placeholder="Search topics or keywords..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                            aria-label="Search prompts"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                            <SearchIcon className="w-5 h-5" />
                        </div>
                    </div>

                    <main>
                        {filteredData.length > 0 ? (
                            filteredData.map(topic => (
                                <TopicCard
                                    key={topic.id}
                                    topic={topic}
                                    isExpanded={searchQuery ? true : expandedTopicId === topic.id}
                                    onToggle={() => handleToggleTopic(topic.id)}
                                    onSubTopicClick={handleSubTopicClick}
                                />
                            ))
                        ) : (
                            <div className="text-center py-10 px-4 bg-gray-800 rounded-lg">
                                <p className="text-gray-400">No prompts found for "{searchQuery}".</p>
                                <p className="text-sm text-gray-500 mt-2">Try a different keyword or clear the search.</p>
                            </div>
                        )}
                    </main>
                     <footer className="text-center mt-12 text-gray-500 text-sm">
                        <p>Select a sub-topic to copy the prompt and start learning with Gemini.</p>
                    </footer>
                </div>
            </div>
            
            <RedirectModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onConfirm={handleConfirmRedirect}
            />
            
            {toastMessage && (
                <div className="fixed bottom-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-pulse">
                    {toastMessage}
                </div>
            )}
        </>
    );
};

export default App;
