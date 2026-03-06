import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Type definitions
  public type Group = {
    id : Nat;
    name : Text;
    description : Text;
    owner : Principal;
  };

  module Group {
    public func compare(group1 : Group, group2 : Group) : Order.Order {
      Nat.compare(group1.id, group2.id);
    };
  };

  public type Participant = Text;

  public type Expense = {
    id : Nat;
    groupId : Nat;
    description : Text;
    amount : Float;
    payer : Participant;
    participants : [Participant];
    date : Time.Time;
  };

  module Expense {
    public func compare(expense1 : Expense, expense2 : Expense) : Order.Order {
      Nat.compare(expense1.id, expense2.id);
    };
  };

  public type Settlement = {
    from : Participant;
    to : Participant;
    amount : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  // Stateful data
  let groups = Map.empty<Nat, Group>();
  let groupParticipants = Map.empty<Nat, List.List<Participant>>();
  let groupExpenses = Map.empty<Nat, List.List<Expense>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextGroupId = 1;
  var nextExpenseId = 1;

  // Initialize access control system state and include authorization logic
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile operations
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Group operations
  public shared ({ caller }) func createGroup(name : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create groups");
    };

    let groupId = nextGroupId;
    nextGroupId += 1;

    let group : Group = {
      id = groupId;
      name;
      description;
      owner = caller;
    };
    groups.add(groupId, group);

    // Add owner as first participant
    let ownerName = "Owner_" # groupId.toText();
    let participants = List.singleton(ownerName);
    groupParticipants.add(groupId, participants);

    groupId;
  };

  public query ({ caller }) func listGroups() : async [Group] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list groups");
    };
    groups.values().toArray().sort();
  };

  // Participant operations
  public shared ({ caller }) func addParticipant(groupId : Nat, participant : Participant) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add participants");
    };

    switch (groups.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        // Only group owner or admin can add participants
        if (caller != group.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only group owner or admin can add participants");
        };

        switch (groupParticipants.get(groupId)) {
          case (null) { Runtime.trap("Group participants not found") };
          case (?participants) {
            participants.add(participant);
          };
        };
      };
    };
  };

  public query ({ caller }) func listParticipants(groupId : Nat) : async [Participant] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list participants");
    };

    switch (groupParticipants.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?participants) {
        let participantsArray = participants.values().toArray().sort();
        var seen : List.List<Text> = List.empty<Text>();

        participantsArray.filter(
          func(p) {
            // Check if we have seen this participant before
            let alreadySeen = seen.values().any(
              func(name) {
                name.equal(p);
              }
            );

            if (not alreadySeen) {
              seen.add(p); // Add to the seen list
              true;
            } else {
              false;
            };
          }
        );
      };
    };
  };

  // Expense operations
  public shared ({ caller }) func addExpense(
    groupId : Nat,
    description : Text,
    amount : Float,
    payer : Participant,
    participants : [Participant]
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add expenses");
    };

    switch (groups.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        // Only group owner or admin can add expenses
        if (caller != group.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only group owner or admin can add expenses");
        };

        let expenseId = nextExpenseId;
        nextExpenseId += 1;

        let expense : Expense = {
          id = expenseId;
          groupId;
          description;
          amount;
          payer;
          participants;
          date = Time.now();
        };

        switch (groupExpenses.get(groupId)) {
          case (null) {
            let expenses = List.singleton<Expense>(expense);
            groupExpenses.add(groupId, expenses);
          };
          case (?expenses) {
            expenses.add(expense);
          };
        };

        expenseId;
      };
    };
  };

  public query ({ caller }) func listExpenses(groupId : Nat) : async [Expense] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list expenses");
    };

    switch (groupExpenses.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?expenses) {
        expenses.values().toArray().sort();
      };
    };
  };

  // Delete operations
  public shared ({ caller }) func deleteExpense(groupId : Nat, expenseId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete expenses");
    };

    switch (groups.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        // Only group owner or admin can delete expenses
        if (caller != group.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only group owner or admin can delete expenses");
        };

        switch (groupExpenses.get(groupId)) {
          case (null) { Runtime.trap("Group not found") };
          case (?expenses) {
            let iter = expenses.values();
            let filtered = List.empty<Expense>();

            let expIter = expenses.values();
            expIter.forEach(
              func(expense) {
                if (expense.id != expenseId) {
                  filtered.add(expense);
                };
              }
            );

            groupExpenses.add(groupId, filtered);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteGroup(groupId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete groups");
    };

    switch (groups.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        // Only group owner or admin can delete the group
        if (caller != group.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only group owner or admin can delete the group");
        };

        groups.remove(groupId);
        groupParticipants.remove(groupId);
        groupExpenses.remove(groupId);
      };
    };
  };

  // Calculation helpers
  public type Amounts = {
    netBalances : [(Text, Float)];
    settlements : [Settlement];
  };

  public query ({ caller }) func calculateBalances(groupId : Nat) : async Amounts {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate balances");
    };

    let netBalances = Map.empty<Text, Float>();

    switch (groupExpenses.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?expenses) {
        expenses.values().forEach(
          func(expense) {
            let share = expense.amount / expense.participants.size().toFloat();

            // Calculate net balance for payer
            switch (netBalances.get(expense.payer)) {
              case (null) {
                netBalances.add(expense.payer, expense.amount);
              };
              case (?existing) {
                netBalances.add(expense.payer, existing + expense.amount);
              };
            };

            // Calculate net balance for each participant
            expense.participants.forEach(
              func(p) {
                if (p != expense.payer) {
                  switch (netBalances.get(p)) {
                    case (null) {
                      netBalances.add(p, -share);
                    };
                    case (?existing) {
                      netBalances.add(p, existing - share);
                    };
                  };
                };
              }
            );
          }
        );
      };
    };

    // Generate settlements (simplified for demonstration)
    let settlements = List.empty<Settlement>();
    netBalances.forEach<((Text, Float)), ()>(
      func((person, balance), _) {
        if (balance > 0) {
          netBalances.forEach<((Text, Float)), ()>(
            func((other, otherBalance), _) {
              if (otherBalance < 0) {
                let settlement : Settlement = {
                  from = other;
                  to = person;
                  amount = Float.min(balance, -otherBalance);
                };
                settlements.add(settlement);
              };
            }
          );
        };
      }
    );

    // Convert netBalances map to array of tuples
    let netBalancesArray = netBalances.toArray();
    let settlementsArray = settlements.toArray();

    {
      netBalances = netBalancesArray;
      settlements = settlementsArray;
    };
  };
};
