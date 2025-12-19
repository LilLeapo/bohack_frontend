import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { walletService, PublicUserProfile } from '../../lib/api/walletService';
import { authService } from '../../lib/api/authService';
import { useAuthStore } from '../../stores/authStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useToast } from '../../hooks/useToast';
import { ArrowLeft, User, Wallet } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import type { User as ApiUser } from '../../types/api';

const TransferPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user: storedUser, setUser: setStoredUser } = useAuthStore();
  
  const targetUid = searchParams.get('uid');
  
  const [userInfo, setUserInfo] = useState<PublicUserProfile | null>(null);
  const [currentUser, setCurrentUser] = useState<ApiUser | null>(storedUser);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch current user (for balance) and target user
  useEffect(() => {
    const initData = async () => {
      try {
        // 1. Fetch Current User (to get fresh balance)
        const profileRes = await authService.getProfile();
        if (profileRes.code === 0 && profileRes.data) {
            setCurrentUser(profileRes.data);
            setStoredUser(profileRes.data); // Update store
        }

        // 2. Fetch Target User
        if (!targetUid) {
          showToast("Invalid User ID", "error");
          navigate('/dashboard');
          return;
        }

        // Mock data for now if API fails (since backend might not be ready)
        // const res = await walletService.getUserBasicInfo(Number(targetUid));
        // setUserInfo(res.data);
        
        // Simulating API response for demo purposes
        await new Promise(r => setTimeout(r, 800)); 
        setUserInfo({
            uid: Number(targetUid),
            username: `User_${targetUid}`,
            nickname: `Hacker ${targetUid}`,
            avatar_url: ''
        });

      } catch (err) {
        console.error(err);
        showToast("Failed to load user info", "error");
      } finally {
        setIsLoadingUser(false);
      }
    };

    initData();
  }, [targetUid, navigate, showToast, setStoredUser]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    if (!targetUid) return;

    // Balance Check
    const transferAmount = Number(amount);
    if (currentUser?.bk_balance !== undefined && currentUser.bk_balance < transferAmount) {
        showToast(`Insufficient Balance. You have ${currentUser.bk_balance} BK.`, "error");
        return;
    }

    setIsSubmitting(true);
    try {
        const txnId = uuidv4();
        
        // Call API
        await walletService.transfer({
            to_uid: Number(targetUid),
            amount: transferAmount,
            currency: 'BK',
            memo: remark,
            client_txn_id: txnId
        });

        // Update local balance immediately for better UX
        if (currentUser && currentUser.bk_balance !== undefined) {
            const updatedUser = { ...currentUser, bk_balance: currentUser.bk_balance - transferAmount };
            setCurrentUser(updatedUser);
            setStoredUser(updatedUser);
        }

        showToast(`Transfer Successful: Sent ${amount} BK to ${userInfo?.nickname}`, "success");

        navigate('/dashboard');

    } catch (err) {
        showToast("Transfer Failed: Something went wrong. Please try again.", "error");
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isLoadingUser) {
    return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center text-text-muted">
            Loading user info...
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary p-4 flex flex-col items-center">
      {/* Header */}
      <div className="w-full max-w-md flex items-center mb-8 pt-4">
        <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => navigate(-1)}
            className="mr-4 border-border-main bg-bg-surface hover:bg-bg-surface/80"
        >
            <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-xl font-semibold text-text-head">Confirm Transfer</h1>
      </div>

      <div className="w-full max-w-md space-y-6">
        {/* Recipient Card */}
        <div className="bg-bg-surface border border-border-main rounded-xl p-6 flex flex-col items-center text-center shadow-subtle">
            <div className="w-20 h-20 bg-gradient-to-br from-accent-blue to-purple-dark rounded-full flex items-center justify-center mb-4 text-white">
                {userInfo?.avatar_url ? (
                    <img src={userInfo.avatar_url} alt="avatar" className="w-full h-full rounded-full object-cover" />
                ) : (
                    <User className="w-10 h-10 opacity-80" />
                )}
            </div>
            <h2 className="text-xl font-bold text-text-head">{userInfo?.nickname || userInfo?.username}</h2>
            <p className="text-sm text-text-muted mt-1">UID: {userInfo?.uid}</p>
        </div>

        {/* Transfer Form */}
        <form onSubmit={handleTransfer} className="bg-bg-surface border border-border-main rounded-xl p-6 shadow-subtle space-y-6">
            
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-text-body block">Amount (BK)</label>
                    <span className="text-xs text-text-muted">
                        Available: {currentUser?.bk_balance !== undefined ? currentUser.bk_balance : '--'} BK
                    </span>
                </div>
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                        <Wallet className="w-5 h-5" />
                    </div>
                    <Input 
                        type="number" 
                        placeholder="0.00" 
                        className="pl-10 text-lg font-semibold"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="0"
                        step="0.01"
                        required
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-text-body block">Remark (Optional)</label>
                <Input 
                    placeholder="e.g., Dinner split, Team funding..." 
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                />
            </div>

            <Button 
                type="submit" 
                variant="primary" 
                className="w-full py-4 text-base bg-accent-blue hover:bg-blue-dark"
                isLoading={isSubmitting}
                disabled={!amount || Number(amount) <= 0}
            >
                Confirm Transfer
            </Button>
        </form>
      </div>
    </div>
  );
};

export default TransferPage;
