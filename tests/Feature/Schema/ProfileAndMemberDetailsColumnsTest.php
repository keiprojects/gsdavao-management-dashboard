<?php

use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\Schema;

test('users have profile and address columns', function () {
    expect(Schema::hasColumns('users', [
        'profile_photo',
        'address',
        'city_municipality',
        'province',
        'zipcode',
    ]))->toBeTrue();

    $user = User::factory()->create([
        'profile_photo' => 'profile-photos/user.jpg',
        'address' => '123 Mabini Street',
        'city_municipality' => 'Davao City',
        'province' => 'Davao del Sur',
        'zipcode' => '8000',
    ]);

    expect($user->profile_photo)->toBe('profile-photos/user.jpg');
    expect($user->city_municipality)->toBe('Davao City');
    expect($user->zipcode)->toBe('8000');
});

test('members have profile address and marital detail columns', function () {
    expect(Schema::hasColumns('members', [
        'profile_photo',
        'address',
        'city_municipality',
        'province',
        'zipcode',
        'marital_status',
        'anniversary_date',
    ]))->toBeTrue();

    $member = Member::factory()->create([
        'profile_photo' => 'profile-photos/member.jpg',
        'address' => '456 Bonifacio Street',
        'city_municipality' => 'Davao City',
        'province' => 'Davao del Sur',
        'zipcode' => '8000',
        'marital_status' => 'married',
        'anniversary_date' => '2020-06-12',
    ]);

    expect($member->profile_photo)->toBe('profile-photos/member.jpg');
    expect($member->marital_status)->toBe('married');
    expect($member->anniversary_date?->toDateString())->toBe('2020-06-12');
});
