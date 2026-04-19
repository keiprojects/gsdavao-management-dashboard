<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile page shares stored avatar url', function () {
    $user = User::factory()->create([
        'profile_photo' => 'profile-photos/test-user.jpg',
    ]);

    $this
        ->actingAs($user)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.avatar', '/storage/profile-photos/test-user.jpg'));
});

test('profile information can be updated', function () {
    $user = User::factory()->create([
        'profile_photo' => 'profile-photos/existing-user.jpg',
    ]);

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'address' => '123 Mabini Street',
            'city_municipality' => 'Davao City',
            'province' => 'Davao del Sur',
            'zipcode' => '8000',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->profile_photo)->toBe('profile-photos/existing-user.jpg');
    expect($user->address)->toBe('123 Mabini Street');
    expect($user->city_municipality)->toBe('Davao City');
    expect($user->province)->toBe('Davao del Sur');
    expect($user->zipcode)->toBe('8000');
    expect($user->email_verified_at)->toBeNull();
});

test('profile photo can be uploaded', function () {
    $user = User::factory()->create();

    Storage::fake('public');

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
            'profile_photo' => UploadedFile::fake()->image('avatar.jpg'),
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->profile_photo)->toStartWith('profile-photos/');
    Storage::disk('public')->assertExists($user->profile_photo);
});

test('replacing a profile photo deletes the old local photo', function () {
    Storage::fake('public');

    $oldPhoto = UploadedFile::fake()
        ->image('old-avatar.jpg')
        ->store('profile-photos', 'public');
    $user = User::factory()->create([
        'profile_photo' => $oldPhoto,
    ]);

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
            'profile_photo' => UploadedFile::fake()->image('new-avatar.jpg'),
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    Storage::disk('public')->assertMissing($oldPhoto);
    Storage::disk('public')->assertExists($user->profile_photo);
});

test('profile photo must be an image', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
            'profile_photo' => UploadedFile::fake()->create('avatar.pdf', 100, 'application/pdf'),
        ])
        ->assertSessionHasErrors('profile_photo')
        ->assertRedirect(route('profile.edit'));
});

test('profile photo must not be larger than two megabytes', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
            'profile_photo' => UploadedFile::fake()->image('avatar.jpg')->size(2049),
        ])
        ->assertSessionHasErrors('profile_photo')
        ->assertRedirect(route('profile.edit'));
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    expect($user->fresh())->not->toBeNull();
});
