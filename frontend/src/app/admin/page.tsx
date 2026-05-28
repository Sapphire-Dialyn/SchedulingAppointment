'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
    useGetAppointmentStatsQuery, 
    useGetDoctorStatsQuery, 
    useGetUserStatsQuery, 
    useGetHospitalCountQuery, 
    useGetAppointmentsQuery 
} from '@/services/adminService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    Users, 
    Stethoscope, 
    Hospital, 
    Calendar,
    TrendingUp,
    TrendingDown,
    Activity,
    Loader2 // Icon cho trạng thái tải
} from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string;
    description: string;
    icon: React.ElementType;
    isLoading: boolean;
    trend?: {
        value: number;
        type: 'up' | 'down';
    };
}

function StatCard({ title, value, description, icon: Icon, trend, isLoading }: StatCardProps) {
    return (
        <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-start h-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                ) : (
                    <>
                        <div className="text-2xl font-bold text-gradient">{value}</div>
                        <p className="text-xs text-muted-foreground">
                            {description}
                        </p>
                        {trend && (
                            <div className={`flex items-center mt-2 text-xs ${
                                trend.type === 'up' ? 'text-green-600' : 'text-red-600'
                            }`}>
                                {trend.type === 'up' ? (
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                ) : (
                                    <TrendingDown className="h-3 w-3 mr-1" />
                                )}
                                {trend.value}% so với tháng trước
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
}

export default function AdminDashboard() {
    const router = useRouter();
    const { data: appointmentStats, isLoading: appointmentStatsLoading } = useGetAppointmentStatsQuery();
    const { data: doctorStats, isLoading: doctorStatsLoading } = useGetDoctorStatsQuery();
    const { data: userStats, isLoading: userStatsLoading } = useGetUserStatsQuery();
    const { data: hospitalCount, isLoading: hospitalCountLoading } = useGetHospitalCountQuery();
    const { data: appointmentsData, isLoading: appointmentsLoading } = useGetAppointmentsQuery({ page: 1, limit: 5 });

    // Trích xuất danh sách lịch hẹn
    const recentAppointments = appointmentsData?.data ?? [];
    // Recent appointments loaded

    // Quick Actions handlers
    const handleAddUser = () => {
        router.push('/admin/users');
    };

    const handleAddDoctor = () => {
        router.push('/admin/doctors');
    };

    const handleAddHospital = () => {
        router.push('/admin/hospitals');
    };

    const handleViewAppointments = () => {
        router.push('/admin/appointments');
    };

    const handleViewSpecialties = () => {
        router.push('/admin/specialties');
    };

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="hero-gradient rounded-xl p-6 text-white">
                <h1 className="text-3xl font-bold mb-2">
                    Chào mừng đến với Admin Dashboard
                </h1>
                <p className="text-white/80">
                    Quản lý và theo dõi hoạt động của hệ thống đặt lịch khám bệnh
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Tổng người dùng"
                    value={(userStats?.data ?? 0).toLocaleString()}
                    description="Người dùng đã đăng ký"
                    icon={Users}
                    isLoading={userStatsLoading}
                    trend={userStats?.trend ? { value: userStats.trend, type: userStats.trend >= 0 ? 'up' : 'down' } : undefined}
                />
                <StatCard
                    title="Tổng bác sĩ"
                    value={(doctorStats?.data ?? 0).toString()}
                    description="Bác sĩ trong hệ thống"
                    icon={Stethoscope}
                    isLoading={doctorStatsLoading}
                    trend={doctorStats?.trend ? { value: doctorStats.trend, type: doctorStats.trend >= 0 ? 'up' : 'down' } : undefined}
                />
                <StatCard
                    title="Tổng bệnh viện"
                    value={(hospitalCount?.data.totalHospitals ?? 0).toString()}
                    description="Bệnh viện hợp tác"
                    icon={Hospital}
                    isLoading={hospitalCountLoading}
                />
                <StatCard
                    title="Tổng lịch hẹn"
                    value={(appointmentStats?.data.totalAppointments ?? 0).toLocaleString()}
                    description="Lịch hẹn đã đặt"
                    icon={Calendar}
                    isLoading={appointmentStatsLoading}
                    trend={appointmentStats?.trend ? { value: appointmentStats.trend, type: appointmentStats.trend >= 0 ? 'up' : 'down' } : undefined}
                />
            </div>

            {/* Charts and Recent Activity */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Recent Appointments */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Activity className="h-5 w-5 mr-2" />
                            Lịch hẹn gần đây
                        </CardTitle>
                        <CardDescription>
                            5 lịch hẹn được tạo gần nhất
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {appointmentsLoading ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentAppointments.length > 0 ? recentAppointments.map((appointment) => (
                                    <div key={appointment.appointmentId} className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                                                <Calendar className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">{appointment.user.fullName ?? 'N/A'}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Bác sĩ: {appointment.doctor.user?.fullName ?? 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {new Date(appointment.scheduledTime).toLocaleDateString('vi-VN')}
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-muted-foreground text-center">Không có lịch hẹn nào gần đây.</p>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Thao tác nhanh</CardTitle>
                        <CardDescription>
                            Các hành động quản lý thường dùng
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3">
                            <button 
                                className="flex items-center justify-center p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors" 
                                onClick={handleAddUser}
                            >
                                <Users className="h-4 w-4 mr-2" />
                                Quản lý người dùng
                            </button>
                            <button 
                                className="flex items-center justify-center p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" 
                                onClick={handleAddDoctor}
                            >
                                <Stethoscope className="h-4 w-4 mr-2" />
                                Quản lý bác sĩ
                            </button>
                            <button 
                                className="flex items-center justify-center p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" 
                                onClick={handleAddHospital}
                            >
                                <Hospital className="h-4 w-4 mr-2" />
                                Quản lý bệnh viện
                            </button>
                            <button 
                                className="flex items-center justify-center p-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors" 
                                onClick={handleViewAppointments}
                            >
                                <Calendar className="h-4 w-4 mr-2" />
                                Xem lịch hẹn
                            </button>
                            <button 
                                className="flex items-center justify-center p-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors" 
                                onClick={handleViewSpecialties}
                            >
                                <Activity className="h-4 w-4 mr-2" />
                                Quản lý chuyên khoa
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* System Status (Static for now) */}
            <Card>
                <CardHeader>
                    <CardTitle>Trạng thái hệ thống</CardTitle>
                    <CardDescription>
                        Tình trạng hoạt động của các thành phần hệ thống
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                            <div>
                                <p className="text-sm font-medium">API Server</p>
                                <p className="text-xs text-muted-foreground">Hoạt động bình thường</p>
                            </div>
                            <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                            <div>
                                <p className="text-sm font-medium">Database</p>
                                <p className="text-xs text-muted-foreground">Kết nối ổn định</p>
                            </div>
                            <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                            <div>
                                <p className="text-sm font-medium">Email Service</p>
                                <p className="text-xs text-muted-foreground">Tải cao</p>
                            </div>
                            <div className="h-3 w-3 bg-yellow-500 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}