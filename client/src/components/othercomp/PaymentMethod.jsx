import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import  { Card }  from "@/components/ui/card";
import { Trash2, Plus, CreditCard, Building, Smartphone } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const PaymentMethodsInput = ({ paymentMethods, onChange }) => {
    const [open, setOpen] = useState(false);
    const [paymentType, setPaymentType] = useState("upi");
    const [formData, setFormData] = useState({});

    const addPaymentMethod = () => {
        if (!validateForm()) return;

        const newMethod = {
            type: paymentType,
            details: { ...formData },
            isPrimary: paymentMethods.length === 0
        };

        onChange([...paymentMethods, newMethod]);
        setFormData({});
        setOpen(false);
    };

    const removePaymentMethod = (index) => {
        onChange(paymentMethods.filter((_, i) => i !== index));
    };

    const setPrimary = (index) => {
        onChange(paymentMethods.map((method, i) => ({
            ...method,
            isPrimary: i === index
        })));
    };

    const validateForm = () => {
        if (paymentType === 'upi') {
            return formData.upiId && formData.upiId.includes('@');
        } else if (paymentType === 'card') {
            return formData.cardNumber && formData.cardHolderName;
        } else if (paymentType === 'bank') {
            return formData.accountNumber && formData.ifscCode && formData.accountHolderName;
        }
        return false;
    };

    const getIcon = (type) => {
        switch(type) {
            case 'upi': return <Smartphone className="h-5 w-5" />;
            case 'card': return <CreditCard className="h-5 w-5" />;
            case 'bank': return <Building className="h-5 w-5" />;
            default: return null;
        }
    };

    const getDisplayText = (method) => {
        if (method.type === 'upi') {
            return method.details.upiId;
        } else if (method.type === 'card') {
            return `**** **** **** ${method.details.cardNumber?.slice(-4)}`;
        } else if (method.type === 'bank') {
            return `${method.details.bankName || 'Bank'} - ${method.details.accountNumber?.slice(-4)}`;
        }
        return '';
    };

    return (
        <div className="space-y-3">
            {/* Display payment methods */}
            {paymentMethods.map((method, index) => (
                <Card key={index} className="p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="text-orange-600">
                                {getIcon(method.type)}
                            </div>
                            <div>
                                <p className="font-medium text-sm capitalize">
                                    {method.type}
                                    {method.isPrimary && (
                                        <span className="ml-2 text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 px-2 py-0.5 rounded">
                                            Primary
                                        </span>
                                    )}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                    {getDisplayText(method)}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {!method.isPrimary && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setPrimary(index)}
                                >
                                    Set Primary
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removePaymentMethod(index)}
                            >
                                <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                        </div>
                    </div>
                </Card>
            ))}

            {/* Add payment method dialog */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Payment Method
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Payment Method</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {/* Payment type selection */}
                        <div>
                            <Label className="mb-3 block">Payment Type</Label>
                            <RadioGroup value={paymentType} onValueChange={(val) => {
                                setPaymentType(val);
                                setFormData({});
                            }}>
                                <div className="flex items-center gap-3">
                                    <RadioGroupItem value="upi" id="upi" />
                                    <Label htmlFor="upi" className="cursor-pointer flex items-center gap-2">
                                        <Smartphone className="h-4 w-4" />
                                        UPI
                                    </Label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <RadioGroupItem value="card" id="card" />
                                    <Label htmlFor="card" className="cursor-pointer flex items-center gap-2">
                                        <CreditCard className="h-4 w-4" />
                                        Card
                                    </Label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <RadioGroupItem value="bank" id="bank" />
                                    <Label htmlFor="bank" className="cursor-pointer flex items-center gap-2">
                                        <Building className="h-4 w-4" />
                                        Bank Account
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        {/* UPI Form */}
                        {paymentType === 'upi' && (
                            <div>
                                <Label htmlFor="upiId">UPI ID</Label>
                                <Input
                                    id="upiId"
                                    placeholder="username@upi"
                                    value={formData.upiId || ''}
                                    onChange={(e) => setFormData({...formData, upiId: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Example: yourname@paytm, yourname@gpay
                                </p>
                            </div>
                        )}

                        {/* Card Form */}
                        {paymentType === 'card' && (
                            <>
                                <div>
                                    <Label htmlFor="cardNumber">Card Number</Label>
                                    <Input
                                        id="cardNumber"
                                        placeholder="1234 5678 9012 3456"
                                        maxLength={16}
                                        value={formData.cardNumber || ''}
                                        onChange={(e) => setFormData({...formData, cardNumber: e.target.value.replace(/\s/g, '')})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="cardHolderName">Card Holder Name</Label>
                                    <Input
                                        id="cardHolderName"
                                        placeholder="Full name on card"
                                        value={formData.cardHolderName || ''}
                                        onChange={(e) => setFormData({...formData, cardHolderName: e.target.value})}
                                    />
                                </div>
                            </>
                        )}

                        {/* Bank Form */}
                        {paymentType === 'bank' && (
                            <>
                                <div>
                                    <Label htmlFor="accountNumber">Account Number</Label>
                                    <Input
                                        id="accountNumber"
                                        placeholder="Enter account number"
                                        value={formData.accountNumber || ''}
                                        onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="ifscCode">IFSC Code</Label>
                                    <Input
                                        id="ifscCode"
                                        placeholder="ABCD0123456"
                                        value={formData.ifscCode || ''}
                                        onChange={(e) => setFormData({...formData, ifscCode: e.target.value.toUpperCase()})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="accountHolderName">Account Holder Name</Label>
                                    <Input
                                        id="accountHolderName"
                                        placeholder="Full name"
                                        value={formData.accountHolderName || ''}
                                        onChange={(e) => setFormData({...formData, accountHolderName: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="bankName">Bank Name</Label>
                                    <Input
                                        id="bankName"
                                        placeholder="Bank name"
                                        value={formData.bankName || ''}
                                        onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                                    />
                                </div>
                            </>
                        )}

                        <Button 
                            onClick={addPaymentMethod} 
                            className="w-full bg-orange-600 hover:bg-orange-700"
                            disabled={!validateForm()}
                        >
                            Add Payment Method
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default PaymentMethodsInput;
